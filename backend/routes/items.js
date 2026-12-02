
const express = require('express');
const router = express.Router();

const Item = require('../models/items');
const Cart = require('../models/cart');
const Order = require('../models/orders');

const adminAuthenticate = require('../middleware/adminauth');
const authenticate = require('../middleware/auth');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// =====================================
// IMAGE UPLOAD CONFIGURATION
// =====================================

const uploadDir = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },

    filename: function (req, file, cb) {
        const safeName = path.basename(file.originalname);
        cb(null, Date.now() + '-' + safeName);
    }
});

const upload = multer({ storage: storage });


// =====================================
// GET ALL ITEMS (EXISTING ROUTE)
// =====================================

router.get('/', async (req, res) => {
    try {
        const itemList = await Item.find();

        res.json({
            success: true,
            data: itemList
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: 'Failed to fetch items'
        });
    }
});


// =====================================
// GET ALL MENU ITEMS (NEW ROUTE)
// =====================================

router.get('/items', async (req, res) => {
    try {
        const itemList = await Item.find();

        res.json({
            success: true,
            data: itemList
        });

    } catch (error) {
        console.error('Error fetching items:', error);

        res.status(500).json({
            success: false,
            error: 'Failed to fetch items'
        });
    }
});


// =====================================
// GET ALL ORDERS FOR ADMIN
// =====================================

router.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('customer')
            .populate('orderItems.item');

        res.json({
            success: true,
            data: orders
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            error: 'Failed to fetch orders'
        });
    }
});


// =====================================
// ADD ITEM (ADMIN ONLY)
// =====================================

router.post('/', adminAuthenticate, upload.single('image'), async (req, res) => {
    try {
        const { name, price, description } = req.body;

        const image = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        if (!name || !price || !description) {
            return res.status(400).json({
                message: 'Name, price, and description are required.'
            });
        }

        const newItem = new Item({
            name,
            price,
            description,
            image
        });

        await newItem.save();

        res.status(201).json({
            success: true,
            data: newItem
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: 'Failed to add item'
        });
    }
});


// =====================================
// GET CART (USER ONLY)
// =====================================

router.get('/cart', authenticate, async (req, res) => {
    try {
        const userCart = await Cart.findOne({
            user: req.user._id
        }).populate('items.item');

        res.json({
            success: true,
            data: userCart
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: 'Failed to fetch cart'
        });
    }
});


// =====================================
// ADD ITEM TO CART (USER ONLY)
// =====================================

router.post('/cart', authenticate, async (req, res) => {
    try {
        const { itemId, quantity } = req.body;

        if (!itemId || !quantity) {
            return res.status(400).json({
                success: false,
                error: 'itemId and quantity are required'
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                error: 'Item not found'
            });
        }

        let userCart = await Cart.findOne({
            user: req.user._id
        });

        if (!userCart) {
            userCart = new Cart({
                user: req.user._id,
                items: [{ item: itemId, quantity }],
                total: item.price * quantity
            });

        } else {
            const existingItemIndex = userCart.items.findIndex(
                cartItem => cartItem.item.toString() === itemId
            );

            if (existingItemIndex >= 0) {
                userCart.items[existingItemIndex].quantity += quantity;

            } else {
                userCart.items.push({
                    item: itemId,
                    quantity
                });
            }

            await userCart.calculateTotal();
        }

        await userCart.save();

        res.json({
            success: true,
            data: userCart
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            error: 'Something went wrong'
        });
    }
});


// =====================================
// CREATE ORDER (USER ONLY)
// =====================================

router.post('/order', authenticate, async (req, res) => {
    try {
        const { items, total, tableNumber } = req.body;

        const order = new Order({
            customer: req.user._id,
            orderItems: items,
            tableNumber,
            total
        });

        await order.save();

        res.json({
            success: true,
            data: order
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            error: 'Failed to create order'
        });
    }
});


// =====================================
// GET USER ORDERS
// =====================================

router.get('/order', authenticate, async (req, res) => {
    try {
        const orders = await Order.find({
            customer: req.user._id
        }).populate('items.item');

        res.json({
            success: true,
            data: orders
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            error: 'Failed to fetch orders'
        });
    }
});


// =====================================
// UPDATE ORDER STATUS (ADMIN ONLY)
// =====================================

router.patch('/orders/:id', adminAuthenticate, async (req, res) => {
    try {
        const { status } = req.body;

        const validStatuses = ['Cooked', 'Delivered'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status'
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        order.status = status;

        await order.save();

        res.json({
            success: true,
            data: order
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            error: 'Failed to update order status'
        });
    }
});


// =====================================
// GET ITEM BY ID
// Keep this route at the bottom
// =====================================

router.get('/:id', authenticate, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                error: 'Item not found'
            });
        }

        res.json({
            success: true,
            data: item
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: 'Failed to fetch item'
        });
    }
});

module.exports = router;
