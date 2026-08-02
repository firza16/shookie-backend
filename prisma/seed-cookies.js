const prisma = require('../src/lib/prisma');

const data = {
  'Classic Cookies': [
    ['Chocolate Chip Cookies', 75000, 'A timeless classic loaded with rich chocolate chips and baked until perfectly golden. Crispy around the edges, soft and gooey in the center—every bite feels like a warm hug.'],
    ['Snickerdoodles', 65000, 'Soft, buttery, and rolled in a generous layer of cinnamon sugar, these cookies bring a little extra sparkle to every bite. Sweet, cozy, and delightfully chewy!'],
    ['Oatmeal Raisin Cookies', 65000, 'Chewy oats, plump raisins, and a hint of warm cinnamon come together in this cozy classic. Wholesome, comforting, and just sweet enough to keep you reaching for another.'],
    ['Sugar Cookies', 55000, 'Soft, buttery, and perfectly sweet, these classic cookies are simple in the most delicious way. A little sprinkle of sweetness is all you need to brighten the day!'],
    ['Peanut Butter Cookies', 65000, 'Rich, nutty, and irresistibly soft, these cookies are packed with creamy peanut butter goodness. A little sweet, a little salty, and a whole lot of delicious!'],
  ],
  'Buttery & Crisp': [
    ['Shortbread Cookies', 65000, 'Buttery, crumbly, and wonderfully delicate, these classic shortbread cookies simply melt in your mouth. Sometimes, keeping things simple makes them even sweeter.'],
    ['Butter Cookies', 60000, 'Rich, buttery, and delicately crisp, these cookies are wonderfully simple and impossible to resist. A classic little treat with plenty of buttery charm.'],
    ['Spritz Cookies', 60000, 'Light, buttery, and delightfully delicate, these charming little cookies are pressed into pretty shapes before baking. Tiny, crisp, and almost too cute to eat!'],
    ['Biscotti', 70000, 'Twice-baked to a satisfying crunch, these Italian-inspired treats are made for dunking, snacking, and savoring. Crisp, golden, and ready for your favorite cup of coffee!'],
    ['Icebox Cookies', 60000, 'Chilled, sliced, and baked to golden perfection, these cookies are crisp around the edges with a wonderfully buttery bite. A classic treat with a clever little twist!'],
  ],
  'Chocolate Favorites': [
    ['Whoopie Pies', 90000, 'Two soft, cake-like cookies meet in the middle with a dreamy layer of creamy filling. Fluffy, sweet, and delightfully messy in the best possible way!'],
    ['Kiss Cookies', 75000, 'A soft, buttery cookie topped with a sweet chocolate kiss—because some cookies deserve a little extra love. One bite is all it takes to fall for them!'],
    ['Crinkle Cookies', 70000, "Soft and fudgy in the middle with a beautifully crinkled powdered-sugar finish. They may look a little messy, but that's part of their charm!"],
    ['Black and White Cookies', 80000, 'Soft, cakey, and topped with two sides of sweet icing, these cookies are a delicious study in contrast. Half chocolate, half vanilla, and completely delightful!'],
    ['White Chocolate Macadamia Nut Cookies', 90000, 'Buttery cookies packed with creamy white chocolate and crunchy macadamia nuts. Sweet, nutty, and loaded with delicious little surprises in every bite!'],
  ],
  'Nutty Treats': [
    ['Snowball Cookies', 70000, 'Buttery, crumbly, and generously dusted with powdered sugar, these little treats are like tiny bites of wintery sweetness. Soft, nutty, and wonderfully melt-in-your-mouth.'],
    ['Crescent Cookies', 70000, 'Delicate and buttery with a charming crescent shape, these cookies are light, crumbly, and wonderfully nutty. A little powdered sugar on top makes them even sweeter!'],
    ['Coconut Macaroons', 70000, 'Chewy coconut goodness with lightly golden edges makes these treats wonderfully tropical and irresistibly sweet. A little crispy, a little chewy, and totally coconut-licious!'],
  ],
  'Filled & Fruity': [
    ['Thumbprint Cookies', 75000, 'Buttery cookies with a sweet little surprise tucked right in the center. Each one is finished with a delicious filling that makes every bite extra special.'],
    ['Tassies', 80000, 'Tiny pastry cups filled with rich, sweet goodness, these bite-sized treats pack plenty of flavor into every little shell. Small in size, big on deliciousness!'],
  ],
  'Fun & Fancy': [
    ['Pinwheel Cookies', 70000, 'Swirled with layers of delicious dough, these cookies are as fun to look at as they are to eat. Crisp, buttery, and guaranteed to make your cookie plate more playful!'],
    ['Macarons', 85000, 'Delicate, colorful, and wonderfully chewy, these French favorites sandwich a smooth, creamy filling between two crisp little shells. Fancy enough for a celebration, delicious enough for any day!'],
    ['Fortune Cookies', 50000, 'Crispy, sweet, and hiding a tiny surprise inside! Crack one open, discover your fortune, and enjoy a little sweetness along the way.'],
    ['Cut-Out Cookies', 75000, 'Rolled, shaped, and baked into all kinds of fun forms, these cookies are made for getting creative. Buttery, sweet, and almost too cute to snack on!'],
  ],
  'Spiced & Seasonal': [
    ['Gingersnaps', 60000, 'Crispy, golden, and packed with the warm zing of ginger and spices. These little cookies bring a delightful snap with a cozy kick in every bite!'],
    ['Molasses Cookies', 65000, 'Soft and chewy with rich molasses and a cozy blend of warm spices, these cookies taste like a little bite of comfort. Deep, sweet, and wonderfully nostalgic.'],
    ['Gingerbread Cookies', 70000, 'Warm spices, sweet molasses, and plenty of holiday cheer come together in every bite. Cozy, fragrant, and ready to make any day feel a little more festive!'],
    ['Lebkuchen Cookies', 75000, 'Soft, warmly spiced, and wonderfully aromatic, these traditional German cookies are filled with cozy holiday flavors. A sweet little taste of festive tradition!'],
  ],
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

async function main() {
  for (const [categoryName, products] of Object.entries(data)) {
    const category = await prisma.category.upsert({
      where: { slug: slugify(categoryName) },
      update: {},
      create: { name: categoryName, slug: slugify(categoryName) },
    });

    for (const [name, price, description] of products) {
      await prisma.product.upsert({
        where: { slug: slugify(name) },
        update: { categoryId: category.id, price, description },
        create: {
          categoryId: category.id,
          name,
          slug: slugify(name),
          price,
          description,
          stock: 50,
          isActive: true,
        },
      });
    }
  }

  console.log('Selesai');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    process.exit(0);
  });