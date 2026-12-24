-- Only track lines inserted after this migration. Historical orders never
-- reserved inventory and must not increase it on cancellation.
CREATE TABLE order_reservations (
  item_id TEXT PRIMARY KEY REFERENCES order_items(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  units INTEGER NOT NULL CHECK(units > 0),
  active INTEGER NOT NULL CHECK(active IN (0,1))
);
CREATE INDEX reservations_by_order ON order_reservations(order_id);

CREATE TRIGGER reserve_new_item AFTER INSERT ON order_items
WHEN NEW.product_id IS NOT NULL
BEGIN
  INSERT INTO order_reservations(item_id, order_id, product_id, units, active)
  SELECT NEW.id, NEW.order_id, NEW.product_id, NEW.quantity, 0;
  UPDATE order_reservations SET active=1 WHERE item_id=NEW.id
    AND (SELECT status FROM orders WHERE id=NEW.order_id) <> 'cancelled';
END;

CREATE TRIGGER change_reservation AFTER UPDATE OF active ON order_reservations
WHEN OLD.active <> NEW.active AND NEW.product_id IS NOT NULL
BEGIN
  SELECT CASE WHEN NEW.active=1 AND COALESCE((SELECT stock FROM products WHERE id=NEW.product_id),0)<NEW.units
    THEN RAISE(ABORT,'inventory constraint: insufficient stock') END;
  UPDATE products SET stock=COALESCE(stock,0)+(OLD.active-NEW.active)*NEW.units WHERE id=NEW.product_id;
END;

CREATE TRIGGER sync_order_inventory AFTER UPDATE OF status ON orders
WHEN (OLD.status='cancelled') <> (NEW.status='cancelled')
BEGIN
  UPDATE order_reservations SET active=(NEW.status <> 'cancelled') WHERE order_id=NEW.id;
END;

CREATE TRIGGER release_removed_item BEFORE DELETE ON order_items
BEGIN
  UPDATE order_reservations SET active=0 WHERE item_id=OLD.id;
END;
