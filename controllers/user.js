// const prisma = require("../config/prisma");

// exports.listUsers = async (req, res) => {
//   try {
//     //code
//     const users = await prisma.user.findMany({
//       select: {
//         id: true,
//         email: true,
//         role: true,
//         enabled: true,
//         address: true,
//       },
//     });
//     res.json(users);
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.changeStatus = async (req, res) => {
//   try {
//     //code
//     const { id, enabled } = req.body;
//     console.log(id, enabled);
//     const user = await prisma.user.update({
//       where: { id: Number(id) },
//       data: { enabled: enabled },
//     });

//     res.send("Update Status Success");
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.changeRole = async (req, res) => {
//   try {
//     //code
//     const { id, role } = req.body;

//     const user = await prisma.user.update({
//       where: { id: Number(id) },
//       data: { role: role },
//     });

//     res.send("Update Role Success");
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.userCart = async (req, res) => {
//   try {
//     //code
//     const { cart } = req.body;
//     console.log(cart);
//     console.log(req.user.id);

//     const user = await prisma.user.findFirst({
//       where: { id: Number(req.user.id) },
//     });
//     // console.log(user)

//     // Check quantity
//     for (const item of cart) {
//       // console.log(item)
//       const product = await prisma.product.findUnique({
//         where: { id: item.id },
//         select: { quantity: true, title: true },
//       });
//       // console.log(item)
//       // console.log(product)
//       if (!product || item.count > product.quantity) {
//         return res.status(400).json({
//           ok: false,
//           message: `ขออภัย. สินค้า ${product?.title || "product"} หมด`,
//         });
//       }
//     }

//     // Deleted old Cart item
//     await prisma.productOnCart.deleteMany({
//       where: {
//         cart: {
//           orderedById: user.id,
//         },
//       },
//     });
//     // Deeted old Cart
//     await prisma.cart.deleteMany({
//       where: { orderedById: user.id },
//     });

//     // เตรียมสินค้า
//     let products = cart.map((item) => ({
//       productId: item.id,
//       count: item.count,
//       price: item.price,
//     }));

//     // หาผลรวม
//     let cartTotal = products.reduce(
//       (sum, item) => sum + item.price * item.count,
//       0
//     );

//     // New cart
//     const newCart = await prisma.cart.create({
//       data: {
//         products: {
//           create: products,
//         },
//         cartTotal: cartTotal,
//         orderedById: user.id,
//       },
//     });
//     console.log(newCart);
//     res.send("Add Cart Ok");
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.getUserCart = async (req, res) => {
//   try {
//     //code
//     // req.user.id
//     const cart = await prisma.cart.findFirst({
//       where: {
//         orderedById: Number(req.user.id),
//       },
//       include: {
//         products: {
//           include: {
//             product: true,
//           },
//         },
//       },
//     });
//     console.log(cart);
//     res.json({
//       products: cart.products,
//       cartTotal: cart.cartTotal,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.emptyCart = async (req, res) => {
//   try {
//     //code
//     const cart = await prisma.cart.findFirst({
//       where: { orderedById: Number(req.user.id) },
//     });
//     if (!cart) {
//       return res.status(400).json({ message: "No cart" });
//     }
//     await prisma.productOnCart.deleteMany({
//       where: { cartId: cart.id },
//     });
//     const result = await prisma.cart.deleteMany({
//       where: { orderedById: Number(req.user.id) },
//     });

//     console.log(result);
//     res.json({
//       message: "Cart Empty Success",
//       deletedCount: result.count,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.saveAddress = async (req, res) => {
//   try {
//     //code
//     const { address } = req.body;
//     console.log(address);
//     const addresssUser = await prisma.user.update({
//       where: {
//         id: Number(req.user.id),
//       },
//       data: {
//         address: address,
//       },
//     });

//     res.json({ ok: true, message: "Address update success" });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.saveOrder = async (req, res) => {
//   try {
//     //code
//     // Step 0 Check Stripe
//     // console.log(req.body)
//     // return res.send('hello Jukkru!!!')
//     // stripePaymentId String
//     // amount          Int
//     // status          String
//     // currentcy       String
//     const { id, amount, status, currency } = req.body.paymentIntent;

//     // Step 1 Get User Cart
//     const userCart = await prisma.cart.findFirst({
//       where: {
//         orderedById: Number(req.user.id),
//       },
//       include: { products: true },
//     });

//     // Check Cart empty
//     if (!userCart || userCart.products.length === 0) {
//       return res.status(400).json({ ok: false, message: "Cart is Empty" });
//     }

//     const amountTHB = Number(amount) / 100;
//     // Create a new Order
//     const order = await prisma.order.create({
//       data: {
//         products: {
//           create: userCart.products.map((item) => ({
//             productId: item.productId,
//             count: item.count,
//             price: item.price,
//           })),
//         },
//         orderedBy: {
//           connect: { id: req.user.id },
//         },
//         cartTotal: userCart.cartTotal,
//         stripePaymentId: id,
//         amount: amountTHB,
//         status: status,
//         currentcy: currency,
//       },
//     });
//     // stripePaymentId String
//     // amount          Int
//     // status          String
//     // currentcy       String

//     // Update Product
//     const update = userCart.products.map((item) => ({
//       where: { id: item.productId },
//       data: {
//         quantity: { decrement: item.count },
//         sold: { increment: item.count },
//       },
//     }));
//     console.log(update);

//     await Promise.all(update.map((updated) => prisma.product.update(updated)));

//     await prisma.cart.deleteMany({
//       where: { orderedById: Number(req.user.id) },
//     });
//     res.json({ ok: true, order });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };
// exports.getOrder = async (req, res) => {
//   try {
//     //code
//     const orders = await prisma.order.findMany({
//       where: { orderedById: Number(req.user.id) },
//       include: {
//         products: {
//           include: {
//             product: true,
//           },
//         },
//       },
//     });
//     if (orders.length === 0) {
//       return res.status(400).json({ ok: false, message: "No orders" });
//     }

//     res.json({ ok: true, orders });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };



const prisma = require("../config/prisma");

// Reusable async error wrapper
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error("🔥 Error:", err);
    res.status(500).json({ ok: false, message: err.message || "Server Error" });
  });

/* =====================
   🧑‍💼 USER MANAGEMENT
===================== */

// List all users
exports.listUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, enabled: true, address: true },
  });
  res.json({ ok: true, data: users });
});

// Change user status (enable/disable)
exports.changeStatus = asyncHandler(async (req, res) => {
  const { id, enabled } = req.body;
  await prisma.user.update({
    where: { id: Number(id) },
    data: { enabled },
  });
  res.json({ ok: true, message: "User status updated successfully" });
});

// Change user role
exports.changeRole = asyncHandler(async (req, res) => {
  const { id, role } = req.body;
  await prisma.user.update({
    where: { id: Number(id) },
    data: { role },
  });
  res.json({ ok: true, message: "User role updated successfully" });
});

/* =====================
   🛒 CART OPERATIONS
===================== */

// Add or update user cart
exports.userCart = asyncHandler(async (req, res) => {
  const { cart } = req.body;
  const userId = Number(req.user.id);

  const user = await prisma.user.findFirst({ where: { id: userId } });
  if (!user) return res.status(404).json({ ok: false, message: "User not found" });

  // Check product stock
  for (const item of cart) {
    const product = await prisma.product.findUnique({
      where: { id: item.id },
      select: { quantity: true, title: true },
    });
    if (!product || item.count > product.quantity) {
      return res.status(400).json({
        ok: false,
        message: `ขออภัย. สินค้า ${product?.title || "product"} หมด`,
      });
    }
  }

  // Delete old cart and products
  await prisma.productOnCart.deleteMany({
    where: { cart: { orderedById: userId } },
  });
  await prisma.cart.deleteMany({ where: { orderedById: userId } });

  // Prepare new cart
  const products = cart.map((item) => ({
    productId: item.id,
    count: item.count,
    price: item.price,
  }));
  const cartTotal = products.reduce(
    (sum, item) => sum + item.price * item.count,
    0
  );

  const newCart = await prisma.cart.create({
    data: {
      products: { create: products },
      cartTotal,
      orderedById: userId,
    },
  });

  res.json({ ok: true, message: "Cart added successfully", data: newCart });
});

// Get user cart
exports.getUserCart = asyncHandler(async (req, res) => {
  const cart = await prisma.cart.findFirst({
    where: { orderedById: Number(req.user.id) },
    include: { products: { include: { product: true } } },
  });
  if (!cart)
    return res.status(400).json({ ok: false, message: "Cart is empty" });

  res.json({
    ok: true,
    data: {
      products: cart.products,
      cartTotal: cart.cartTotal,
    },
  });
});

// Empty cart
exports.emptyCart = asyncHandler(async (req, res) => {
  const userId = Number(req.user.id);
  const cart = await prisma.cart.findFirst({ where: { orderedById: userId } });

  if (!cart) return res.status(400).json({ ok: false, message: "No cart" });

  await prisma.productOnCart.deleteMany({ where: { cartId: cart.id } });
  const result = await prisma.cart.deleteMany({ where: { orderedById: userId } });

  res.json({
    ok: true,
    message: "Cart emptied successfully",
    deletedCount: result.count,
  });
});

/* =====================
   🏠 ADDRESS
===================== */

exports.saveAddress = asyncHandler(async (req, res) => {
  const { address } = req.body;
  await prisma.user.update({
    where: { id: Number(req.user.id) },
    data: { address },
  });
  res.json({ ok: true, message: "Address updated successfully" });
});

/* =====================
   📦 ORDER MANAGEMENT
===================== */

// Save new order (after payment)
exports.saveOrder = asyncHandler(async (req, res) => {
  const { id, amount, status, currency } = req.body.paymentIntent;
  const userId = Number(req.user.id);

  const userCart = await prisma.cart.findFirst({
    where: { orderedById: userId },
    include: { products: true },
  });

  if (!userCart || userCart.products.length === 0) {
    return res.status(400).json({ ok: false, message: "Cart is empty" });
  }

  const amountTHB = Number(amount) / 100;

  const order = await prisma.order.create({
    data: {
      products: {
        create: userCart.products.map((item) => ({
          productId: item.productId,
          count: item.count,
          price: item.price,
        })),
      },
      orderedBy: { connect: { id: userId } },
      cartTotal: userCart.cartTotal,
      stripePaymentId: id,
      amount: amountTHB,
      status,
      currentcy: currency,
    },
  });

  // Update stock and sold count
  await Promise.all(
    userCart.products.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: {
          quantity: { decrement: item.count },
          sold: { increment: item.count },
        },
      })
    )
  );

  await prisma.cart.deleteMany({ where: { orderedById: userId } });
  res.json({ ok: true, message: "Order saved successfully", data: order });
});

// Get all orders for user
exports.getOrder = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { orderedById: Number(req.user.id) },
    include: { products: { include: { product: true } } },
  });

  if (orders.length === 0)
    return res.status(400).json({ ok: false, message: "No orders found" });
  res.json({ ok: true, data: orders });
});
