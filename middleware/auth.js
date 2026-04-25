import jwt from "jsonwebtoken";

const authUser = async (req, res, next) => {
  const { token } = req.headers;

  if (!token) {
    return res.json({ success: false, msg: "Token not provided" });
  }

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    req.body.userId = decodedToken.id; //"userId" for addToCart()

    next();
  } catch (e) {
    console.log(e);
    res.json({ success: false, msg: e.message });
  }
};

export default authUser;
