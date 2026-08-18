// cartRoutes.js
const express = require('express');
const { protect } = require('../middleware/auth');
const { getCart, addToCart, removeFromCart, clearCart } = require('../controllers/index');
const cartRouter = express.Router();
cartRouter.use(protect);
cartRouter.get('/', getCart);
cartRouter.post('/', addToCart);
cartRouter.delete('/clear', clearCart);
cartRouter.delete('/:productId', removeFromCart);
module.exports = cartRouter;
