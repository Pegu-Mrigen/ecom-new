import userModel from "./../models/userModel.js";

const addToCart = async (req, res) => {
  try {
    const { userId, itemId, size="L" } = req.body;
    const userData = await userModel.findById(userId);
    let cartData = await userData.cartData;
    if (cartData[itemId]) {
      if (cartData[itemId][size]) cartData[itemId][size] += 1;
      else cartData[itemId][size] = 1;
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }
    await userModel.findByIdAndUpdate(userId, { cartData });
    res.json({ success: true, msg: "Item added to cart" });
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: "Item not added!" });
  }
};

const updateCart = async (req, res) => {
  try {
    const { userId, itemId, size, quantity } = req.body;
    const userData = await userModel.findById(userId);
    let cartData = await userData.cartData;

    cartData[itemId][size] = quantity;

    await userModel.findByIdAndUpdate(userId, { cartData });
    res.json({ success: true, message: "Cart Updated Successfully!" });
  } catch (e) {
    console.log(e);
    res.json({ success: false, message: e.message });
  }
};
const getUserCart = async (req, res) => {
  try {
    const { userId } = req.body;
    const userData = await userModel.findById(userId);

    let cartData = await userData.cartData;
    //   res.json({ success: true, cartData:userData.cartData });
    res.json({ success: true, cartData });
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};
export { addToCart, updateCart, getUserCart };
