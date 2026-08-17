CREATE DATABASE IF NOT EXISTS legacy_inventory;
USE legacy_inventory;

CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    existencias INT NOT NULL DEFAULT 0,
    ubicacion VARCHAR(100)
);

INSERT INTO inventory (nombre, existencias, ubicacion) VALUES
('Café Americano', 95, 'Bodega A'),
('Café Latte', 88, 'Bodega A'),
('Cappuccino', 80, 'Bodega A'),
('Espresso Simple', 115, 'Bodega A'),
('Espresso Doble', 98, 'Bodega A'),
('Mocha', 65, 'Bodega A'),
('Café Helado', 58, 'Bodega B'),
('Frappé de Café', 50, 'Bodega B'),
('Té Chai Latte', 48, 'Bodega B'),
('Té Verde', 62, 'Bodega B'),
('Chocolate Caliente', 55, 'Bodega B'),
('Croissant Simple', 38, 'Bodega C'),
('Croissant de Jamón y Queso', 32, 'Bodega C'),
('Muffin de Arándanos', 42, 'Bodega C'),
('Muffin de Chocolate', 40, 'Bodega C'),
('Bagel con Queso Crema', 28, 'Bodega C'),
('Sandwich de Pollo', 22, 'Bodega D'),
('Sandwich Vegetariano', 20, 'Bodega D'),
('Brownie', 45, 'Bodega D'),
('Cheesecake', 27, 'Bodega D');
