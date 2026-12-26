const CATEGORY_IMAGES = {
  groceries: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=70',
  electronics: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=400&q=70',
  clothing: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=400&q=70',
  home: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=70',
  beauty: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=70',
  furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=70',
  sports: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=70',
  books: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=70',
  automotive: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=70',
  services: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=400&q=70',
  other: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=70'
};

const KEYWORD_IMAGES = [
  { keys: ['olive oil', 'oil', 'ghee'], src: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=70' },
  { keys: ['milk', 'dairy'], src: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=400&q=70' },
  { keys: ['rice', 'grain'], src: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=70' },
  { keys: ['bread', 'bakery'], src: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=70' },
  { keys: ['fruit', 'apple', 'banana'], src: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=400&q=70' },
  { keys: ['vegetable', 'tomato'], src: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=70' },
  { keys: ['coffee', 'tea'], src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&q=70' },
  { keys: ['headphone', 'earbud', 'audio'], src: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=70' },
  { keys: ['phone', 'mobile', 'iphone', 'android'], src: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=70' },
  { keys: ['laptop', 'computer', 'macbook'], src: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=70' },
  { keys: ['tv', 'television', 'monitor'], src: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=400&q=70' },
  { keys: ['camera'], src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=70' },
  { keys: ['watch'], src: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=70' },
  { keys: ['shirt', 't-shirt', 'tshirt', 'top'], src: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=70' },
  { keys: ['jeans', 'pant', 'trouser'], src: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=70' },
  { keys: ['shoe', 'sneaker', 'footwear'], src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=70' },
  { keys: ['jacket', 'coat'], src: 'https://images.unsplash.com/photo-1520975958225-5f5f6f6f0b1b?auto=format&fit=crop&w=400&q=70' },
  { keys: ['dress'], src: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=400&q=70' },
  { keys: ['detergent', 'clean', 'soap', 'wash'], src: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=400&q=70' },
  { keys: ['kitchen', 'pan', 'cook', 'utensil'], src: 'https://images.unsplash.com/photo-1556911220-bffba0dcb6e7?auto=format&fit=crop&w=400&q=70' },
  { keys: ['furniture', 'chair', 'table', 'sofa'], src: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=70' },
  { keys: ['bulb', 'light', 'led'], src: 'https://images.unsplash.com/photo-1534105615256-13940a60ff9f?auto=format&fit=crop&w=400&q=70' },
  { keys: ['water', 'bottle'], src: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=70' }
];

export const FALLBACK_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=70';

export function getProductImage({ productName = '', brand = '', category = 'other' } = {}) {
  const haystack = `${productName} ${brand}`.toLowerCase();
  const match = KEYWORD_IMAGES.find((entry) => entry.keys.some((key) => haystack.includes(key)));
  const src = match?.src || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.other || FALLBACK_PRODUCT_IMAGE;
  const label = productName || brand || 'Product';
  return {
    src,
    fallback: CATEGORY_IMAGES[category] || FALLBACK_PRODUCT_IMAGE,
    alt: `${label} image`
  };
}
