CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    precio NUMERIC(10,2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    descripcion TEXT
);

CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    identidad_cifrada BYTEA NOT NULL
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    id_customer INTEGER REFERENCES customers(id),
    fecha TIMESTAMP DEFAULT NOW(),
    total NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    id_order INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    id_catalog INTEGER REFERENCES products(id),
    cantidad INTEGER NOT NULL DEFAULT 1,
    subtotal NUMERIC(10,2) NOT NULL
);
