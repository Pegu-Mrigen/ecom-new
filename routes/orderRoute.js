import express from "express";

import adminAuth from "./../middleware/adminAuth.js";
import authUser from "./../middleware/auth.js";
import {
  placeOrderCOD,
  placeOrderRazorpay,
  placeOrderStripe,
  allOrders,
  userOrders,
  orderUpdate,
  verifyStripe,
  verifyRazorpay,
} from "../controllers/orderController.js";

const orderRouter = express.Router();
//ADMIN ROUTES
orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, orderUpdate);

//PAYMENT ROUTES
orderRouter.post("/place", authUser, placeOrderCOD);
orderRouter.post("/stripe", authUser, placeOrderStripe);
orderRouter.post("/razorpay", authUser, placeOrderRazorpay);

//USER ROUTES
orderRouter.post("/userOrders", authUser, userOrders);

// VERIFY PAYMENT STATUS

orderRouter.post("/verifyStripe", authUser, verifyStripe);
orderRouter.post("/verifyRazorpay", authUser, verifyRazorpay);

export default orderRouter;
