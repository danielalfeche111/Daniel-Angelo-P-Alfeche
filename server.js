/*
======================================================================
  ACTIVITY 3: SERVER AND DATABASE SETUP
======================================================================
*/

// --- Component: Server Setup ---
const express = require('express');
const mysql = require('mysql2'); // --- Component: Database Setup ---
const cors = require('cors'); // --- Component: package.json Requirements ---

const port = 19132;
const server = express();

// --- Middleware ---
server.use(cors()); // Use cors
server.use(express.json()); // For parsing POST/PUT request bodies

// --- Component: Database Setup ---
const database = mysql.createConnection({
    host: "localhost",
    user: "root",
    port: 3306,               // use number, change only if your server uses a different port
    password: "danielgwapo",
    database: "alfeche"       // removed trailing space
});

// add connection error listener and helpful debug logging
database.connect((err) => {
    if (err) {
        console.error("Error connecting to database:", err.message || err);
        process.exit(1); // stop server start if DB connection fails
    }
    console.log("Connected to database 'alfeche' successfully!");
});

database.on('error', (err) => {
    // keeps the app from silently failing on connection errors
    console.error("MySQL connection error:", err && err.code, err && err.message);
});

// --- Component: Server Setup (Listen) ---
server.listen(port, () => {
    console.log(`Server is running on port ${port}`); // Logs confirmation
});

/*
======================================================================
  API ROUTES
======================================================================
*/

// --- Test Route ---
server.get('/', (req, res) => {
    res.send('Welcome to the API!');
});

/*
======================================================================
  PRODUCTS API (Activities 4, 5, 6, 7)
======================================================================
*/

// --- ACTIVITY 4: GET Method (View All Products) ---
server.get('/products', (req, res) => {
    const sql = "SELECT * FROM products";
    database.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Error retrieving products" });
        }
        res.status(200).json(result);
    });
});

// --- ACTIVITY 4: GET Method (View Product by ID) ---
server.get('/products/:id', (req, res) => {
    const productId = req.params.id;
    // Uses parameterized queries
    const sql = "SELECT * FROM products WHERE id = ?"; 
    
    database.query(sql, [productId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Error retrieving product" });
        }
        if (result.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(result[0]);
    });
});

// --- ACTIVITY 5: POST Method (Create Product) ---
server.post('/products', (req, res) => {
    const { name, description, price, stock_quantity } = req.body;

    // --- Component: Validates input ---
    if (!name || !description || price === undefined || stock_quantity === undefined) {
        return res.status(400).json({ error: "Missing required fields." });
    }

    // --- Component: Uses parameterized queries ---
    const sql = "INSERT INTO products (name, description, price, stock_quantity) VALUES (?, ?, ?, ?)";
    const values = [name, description, price, stock_quantity];

    database.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error creating product:", err);
            return res.status(500).json({ error: "Error creating product" });
        }
        // --- Component: Sends confirmation ---
        res.status(201).json({
            message: "Product created successfully",
            productId: result.insertId
        });
    });
});

// --- ACTIVITY 6: PUT Method (Update Product) ---
server.put('/products/:id', (req, res) => {
    const productId = req.params.id;
    const { name, description, price, stock_quantity } = req.body;

    // --- Component: Input validation (simple check) ---
     if (!name || !description || price === undefined || stock_quantity === undefined) {
        return res.status(400).json({ error: "Missing required fields." });
    }

    // --- Component: Uses parameterized queries ---
    const sql = "UPDATE products SET name = ?, description = ?, price = ?, stock_quantity = ? WHERE id = ?";
    const values = [name, description, price, stock_quantity, productId];

    database.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error updating product:", err);
            return res.status(500).json({ error: "Error updating product" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found, no update performed" });
        }
        // --- Component: Sends confirmation ---
        res.status(200).json({ message: "Product updated successfully" });
    });
});

// --- ACTIVITY 7: DELETE Method (Remove Product) ---
server.delete('/products/:id', (req, res) => {
    const productId = req.params.id;
    // --- Component: Uses parameterized query ---
    const sql = "DELETE FROM products WHERE id = ?";

    database.query(sql, [productId], (err, result) => {
        if (err) {
            console.error("Error deleting product:", err);
            return res.status(500).json({ error: "Error deleting product" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found, no deletion performed" });
        }
        // --- Component: Sends confirmation ---
        res.status(200).json({ message: "Product deleted successfully" });
    });
});

/*
======================================================================
  USERS API (Activities 4, 5, 6, 7)
======================================================================
*/

// --- USERS API (Activities 4, 5, 6, 7) ---
server.get('/users', (req, res) => {
    const sql = "SELECT id, first_name, last_name, email FROM users";
    console.debug("[SQL] GET /users ->", sql);
    database.query(sql, (err, result) => {
        if (err) {
            console.error("Error retrieving users:", err);
            if (err.code === 'ER_NO_SUCH_TABLE') {
                return res.status(500).json({ error: "Users table not found. Create the 'users' table." });
            }
            if (err.code === 'ER_BAD_DB_ERROR') {
                return res.status(500).json({ error: "Database not found. Check connection config." });
            }
            return res.status(500).json({ error: "Error retrieving users" });
        }
        return res.status(200).json(result);
    });
});

server.get('/users/:id', (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: "Invalid user id" });
    }
    const sql = "SELECT id, first_name, last_name, email FROM users WHERE id = ?";
    console.debug("[SQL] GET /users/:id ->", sql, "params:", userId);
    database.query(sql, [userId], (err, result) => {
        if (err) {
            console.error("Error retrieving user:", err);
            return res.status(500).json({ error: "Error retrieving user" });
        }
        if (!result || result.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json(result[0]);
    });
});

server.post('/users', (req, res) => {
    const { first_name, last_name, email } = req.body;

    // validate input
    if (!first_name || !last_name || !email) {
        return res.status(400).json({ error: "First name, last name, and email are required." });
    }

    const sql = "INSERT INTO users (first_name, last_name, email) VALUES (?, ?, ?)";
    const values = [first_name, last_name, email];
    console.debug("[SQL] POST /users ->", sql, "values:", ["<first_name>", "<last_name>", "<email>"]);

    database.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error creating user:", err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: "Email already exists" });
            }
            return res.status(500).json({ error: "Error creating user" });
        }
        return res.status(201).json({ message: "User created successfully", userId: result.insertId });
    });
});

server.put('/users/:id', (req, res) => {
    const userId = Number(req.params.id);
    const email = req.body.email && String(req.body.email).trim();

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: "Invalid user id" });
    }
    if (!email) {
        return res.status(400).json({ error: "Email is required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format." });
    }

    const sql = "UPDATE users SET email = ? WHERE id = ?";
    const values = [email, userId];
    console.debug("[SQL] PUT /users/:id ->", sql, "params:", ["<email>", userId]);

    database.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error updating user:", err);
            if (err && err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: "Email already exists" });
            }
            return res.status(500).json({ error: "Error updating user" });
        }
        if (!result || result.affectedRows === 0) {
            return res.status(404).json({ message: "User not found, no update performed" });
        }
        return res.status(200).json({ message: "User updated successfully" });
    });
});

server.delete('/users/:id', (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: "Invalid user id" });
    }

    const sql = "DELETE FROM users WHERE id = ?";
    console.debug("[SQL] DELETE /users/:id ->", sql, "param:", userId);

    database.query(sql, [userId], (err, result) => {
        if (err) {
            console.error("Error deleting user:", err);
            return res.status(500).json({ error: "Error deleting user" });
        }
        if (!result || result.affectedRows === 0) {
            return res.status(404).json({ message: "User not found, no deletion performed" });
        }
        return res.status(200).json({ message: "User deleted successfully" });
    });
});