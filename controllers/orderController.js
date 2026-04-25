import orderModel from "./../models/orderModel.js";
import userModel from "./../models/userModel.js";
import Stripe from "stripe";
import razorpay from "razorpay";

// GLOBAL VARIABLES
const currency = "inr";

const deliverCharge = 10;

//GATEWAY INITIALIZE

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const razorpayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,

  // key_id: "rzp_test_yS7G1PGP5asSsk",
  // key_secret: "vSLMOcVE0xD9q29zaekdH6EQ",
});

const placeOrderCOD = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "COD",
      payment: false,
      date: Date.now(),
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    res.json({ success: true, msg: "Order placed successfully!" });
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};

const placeOrderStripe = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;
    const { origin } = req.headers;
    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "Stripe",
      payment: false,
      date: Date.now(),
    };
    const newOrder = new orderModel(orderData);
    await newOrder.save();

    const line_items = items.map((item) => ({
      price_data: {
        currency: currency,
        product_data: {
          name: item.name,
        },
        unit_amount: item.price * 100,
      },
      quantity: item.quantity,
    }));

    line_items.push({
      price_data: {
        currency: currency,
        product_data: {
          name: "Delivery Charges",
        },
        unit_amount: deliverCharge * 100,
      },
      quantity: 1,
    });

    const session = await stripe.checkout.sessions.create({
      success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${origin}/verify?success=fasle&orderId=${newOrder._id}`,
      line_items,
      mode: "payment",
    });

    res.json({ success: true, session_url: session.url });
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};

// VERIFY STRIPE

const verifyStripe = async (req, res) => {
  const { userId, success, orderId } = req.body;
  try {
    if (success === "true") {
      await orderModel.findByIdAndUpdate(orderId, { payment: true });
      await userModel.findByIdAndUpdate(userId, { cartData: {} });
      res.json({ success: true, msg: "Payment Successful!" });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      res.json({ success: false, msg: "Payment Failed!" });
    }
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};

const placeOrderRazorpay = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;
    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "Razorpay",
      payment: false,
      date: Date.now(),
    };
    const newOrder = new orderModel(orderData);
    await newOrder.save();
    const options = {
      amount: amount * 100,
      currency: currency.toUpperCase(),
      //currency: "INR",
      receipt: newOrder._id.toString(),
    };

    await razorpayInstance.orders.create(options, (error, order) => {
      //razorpayInstance.orders.create(options, (error, order) => {
      //console.log(order)
      if (error) {
        console.log(error);
        //await orderModel.findByIdAndDelete(newOrder._id);
        return res.json({
          success: false,
          // msg: "Failed to place order. Please try again later from orderController",
          msg: error,
        });
      }
      res.json({ success: true, order });
    });
  } catch (e) {
    console.log(e);

    res.json({ success: false, msg: e.message });
  }
};

const verifyRazorpay = async (req, res) => {
  try {
    const { userId, razorpay_order_id } = req.body;
    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);
    //console.log(orderInfo);

    if (orderInfo.status === "paid") {
      await orderModel.findByIdAndUpdate(orderInfo.receipt, { payment: true });
      await userModel.findByIdAndUpdate(userId, { cartData: {} });
      res.json({ success: true, msg: "Payment Successful!" });
    } else {
      res.json({ success: false, message: "Payment Failed" });
    }
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};

//FOR ADMIN ORDER DATA
const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({});

    res.json({ success: true, orders });
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};
//FOR USER ORDER DATA
const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;
    const orders = await orderModel.find({ userId });
    res.json({ success: true, orders });
  } catch (e) {
    console.log(e);
  }
};
//FOR ADMIN ORDER UPDATE
const orderUpdate = async (req, res) => {
  try {
    const { orderId, status } = req.body;

    await orderModel.findByIdAndUpdate(orderId, { status });

    res.json({ success: true, msg: "Order updated successfully!" });
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};

export {
  placeOrderCOD,
  placeOrderRazorpay,
  placeOrderStripe,
  allOrders,
  userOrders,
  orderUpdate,
  verifyStripe,
  verifyRazorpay,
};
