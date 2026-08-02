const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const authController = require("../controllers/authController");
const categoryController = require("../controllers/categoryController");
const productController = require("../controllers/productController");
const cartController = require("../controllers/cartController");
const checkoutController = require("../controllers/checkoutController");
const orderController = require("../controllers/orderController");

// auth
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", auth, authController.logout);
router.get("/profile", auth, authController.profile);
router.put("/profile", auth, authController.updateProfile);

// categories
router.get("/categories", categoryController.index);

// products
router.get("/products", productController.index);
router.get("/products/:slug", productController.show);

// cart
router.get("/cart", auth, cartController.index);
router.post("/cart", auth, cartController.store);
router.put("/cart/:item", auth, cartController.update);
router.delete("/cart/:item", auth, cartController.destroy);

// checkout
router.post("/checkout", auth, checkoutController.store);
router.post("/orders/:invoice/confirm-payment", auth, checkoutController.confirmPayment);

// orders
router.get("/orders", auth, orderController.index);
router.get("/orders/:invoice", auth, orderController.show);

module.exports = router;
