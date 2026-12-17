export type CategoryId = 'women' | 'men' | 'kids' | 'shoes' | 'bags' | 'accessories';

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  image: string;
  blurb: string;
}

export interface Product {
  key: string;
  dbId?: string;
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  features: string[];
  stock: number;
  sold: number;
  fastDelivery: boolean;
}

export const CATEGORIES: Category[] = [
  { id: 'women', name: 'أزياء نسائية', short: 'نسائي', image: '/generated/product-dress.jpg', blurb: 'فساتين، عبايات، معاطف وقمصان' },
  { id: 'men', name: 'أزياء رجالية', short: 'رجالي', image: '/generated/product-blazer.jpg', blurb: 'قمصان، بليزرات، جينز وجاكيتات' },
  { id: 'kids', name: 'أزياء أطفال', short: 'أطفال', image: '/generated/product-kids.jpg', blurb: 'قطع مريحة وخامات آمنة' },
  { id: 'shoes', name: 'أحذية', short: 'أحذية', image: '/generated/product-sneaker.jpg', blurb: 'سنيكرز وأحذية كلاسيكية' },
  { id: 'bags', name: 'حقائب', short: 'حقائب', image: '/generated/product-bag.jpg', blurb: 'حقائب يد وجلد طبيعي' },
  { id: 'accessories', name: 'إكسسوارات', short: 'إكسسوارات', image: '/generated/product-scarf.jpg', blurb: 'أوشحة، أحزمة وتفاصيل مميزة' },
];

const CLOTHING_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const SHOE_SIZES = ['40', '41', '42', '43', '44', '45'];
const ONE_SIZE = ['مقاس واحد'];

const RAW_PRODUCTS: Omit<Product, 'key'>[] = [
  {
    id: 1,
    slug: 'trench-coat-camel',
    name: 'معطف ترنش كتاني كلاسيكي',
    brand: 'حازم أتيليه',
    category: 'women',
    price: 389,
    oldPrice: 549,
    rating: 4.8,
    reviews: 214,
    image: '/generated/product-trench.jpg',
    badge: 'الأكثر مبيعاً',
    colors: [
      { name: 'كامل', hex: '#C9A87C' },
      { name: 'أسود', hex: '#1C1C1C' },
      { name: 'زيتي', hex: '#5C6650' },
    ],
    sizes: CLOTHING_SIZES,
    description:
      'معطف ترنش بقصّة كلاسيكية من قماش كتاني ثقيل، بحزام قابل للربط وياقة عريضة. تصميم عملي وأنيق يناسب الدوام والمناسبات، مع جيوب جانبية مبطّنة وبطانة داخلية ناعمة.',
    features: ['95% قطن - 5% إيلاستين', 'بطانة داخلية كاملة', 'حزام وأزرار معدنية', 'قابل للتنظيف الجاف'],
    stock: 18,
    sold: 1243,
    fastDelivery: true,
  },
  {
    id: 2,
    slug: 'abaya-gold-embroidery',
    name: 'عباية سوداء بتطريز ذهبي',
    brand: 'حازم أتيليه',
    category: 'women',
    price: 259,
    oldPrice: 329,
    rating: 4.9,
    reviews: 389,
    image: '/generated/product-abaya.jpg',
    badge: 'وصل حديثاً',
    colors: [
      { name: 'أسود', hex: '#151515' },
      { name: 'كحلي', hex: '#1E2A44' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'عباية بقصّة واسعة مريحة من قماش كريب خفيف لا يشف، مع تطريز ذهبي يدوي على الأكمام والحاشية. مناسبة للاستخدام اليومي والمناسبات، وسهلة الكي.',
    features: ['قماش كريب خفيف', 'تطريز ذهبي على الأكمام', 'قصّة واسعة مريحة', 'قابل للغسل في الغسالة'],
    stock: 26,
    sold: 2107,
    fastDelivery: true,
  },
  {
    id: 3,
    slug: 'oxford-shirt-white',
    name: 'قميص أوكسفورد قطني أبيض',
    brand: 'حازم مان',
    category: 'men',
    price: 149,
    oldPrice: 189,
    rating: 4.6,
    reviews: 176,
    image: '/generated/product-shirt.jpg',
    colors: [
      { name: 'أبيض', hex: '#FFFFFF' },
      { name: 'أزرق فاتح', hex: '#A9C4DD' },
    ],
    sizes: CLOTHING_SIZES,
    description:
      'قميص أوكسفورد من قطن 100% بنسج متين، بياقة مثبّتة وأزرار صدفية. قصّة مستقيمة تسمح بالحركة، ومناسب للعمل والإطلالات شبه الرسمية.',
    features: ['قطن 100%', 'قصّة مستقيمة', 'ياقة مقوّاة', 'لا يحتاج كي مكثّف'],
    stock: 42,
    sold: 892,
    fastDelivery: true,
  },
  {
    id: 4,
    slug: 'navy-wool-blazer',
    name: 'بليزر صوف كحلي بقصّة عصرية',
    brand: 'حازم مان',
    category: 'men',
    price: 429,
    oldPrice: 599,
    rating: 4.7,
    reviews: 98,
    image: '/generated/product-blazer.jpg',
    badge: 'خصم 28%',
    colors: [
      { name: 'كحلي', hex: '#22314A' },
      { name: 'رمادي', hex: '#575F6B' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'بليزر بصوف مخلوط بقصّة ضيقة قليلاً عند الخصر، بصفّ واحد من الأزرار وجيوب داخلية. يعطي إطلالة رسمية أنيقة مع راحة طوال اليوم.',
    features: ['70% صوف - 30% بوليستر', 'بطانة ساتان ناعمة', 'فتحتان خلفيتان', 'جيوب داخلية'],
    stock: 12,
    sold: 431,
    fastDelivery: false,
  },
  {
    id: 5,
    slug: 'floral-midi-dress',
    name: 'فستان صيفي ميدي بنقشة زهور',
    brand: 'حازم أتيليه',
    category: 'women',
    price: 199,
    oldPrice: 279,
    rating: 4.5,
    reviews: 267,
    image: '/generated/product-dress.jpg',
    colors: [
      { name: 'عاجي', hex: '#F1E8DA' },
      { name: 'وردي', hex: '#D9A3A3' },
    ],
    sizes: CLOTHING_SIZES,
    description:
      'فستان ميدي خفيف بنقشة زهور هادئة، بأكمام قصيرة وخصر مرن. قماش ناعم يسمح بالتهوية، مثالي للأجواء الحارة والمناسبات النهارية.',
    features: ['فيسكوز ناعم', 'خصر مرن', 'أكمام قصيرة', 'بطانة خفيفة'],
    stock: 31,
    sold: 1580,
    fastDelivery: true,
  },
  {
    id: 6,
    slug: 'slim-fit-jeans',
    name: 'جينز سليم فيت أزرق داكن',
    brand: 'حازم مان',
    category: 'men',
    price: 179,
    oldPrice: 229,
    rating: 4.4,
    reviews: 312,
    image: '/generated/product-jeans.jpg',
    colors: [
      { name: 'أزرق داكن', hex: '#2B3A55' },
      { name: 'أسود', hex: '#1A1A1A' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'جينز بقصّة سليم فيت من قطن مرن يمنح حرية حركة أكبر، بخياطة مزدوجة وأزرار معدنية متينة. لون داكن ثابت لا يبهت مع الغسل.',
    features: ['98% قطن - 2% إيلاستين', 'قصّة سليم فيت', 'خياطة مزدوجة', 'لون ثابت'],
    stock: 55,
    sold: 2211,
    fastDelivery: true,
  },
  {
    id: 7,
    slug: 'white-leather-sneakers',
    name: 'سنيكرز جلد أبيض مينيمال',
    brand: 'حازم شوز',
    category: 'shoes',
    price: 299,
    oldPrice: 399,
    rating: 4.8,
    reviews: 503,
    image: '/generated/product-sneaker.jpg',
    badge: 'الأكثر تقييماً',
    colors: [
      { name: 'أبيض', hex: '#F7F5F0' },
      { name: 'بيج', hex: '#D8C8AE' },
    ],
    sizes: SHOE_SIZES,
    description:
      'سنيكرز بتصميم بسيط من جلد طبيعي، بنعل مطاطي مرن ومبطّن من الداخل. يناسب الاستخدام اليومي والمشي الطويل، وسهل التنسيق مع كل الإطلالات.',
    features: ['جلد طبيعي', 'نعل مطاطي مضاد للانزلاق', 'بطانة قطنية', 'وزن خفيف'],
    stock: 24,
    sold: 1764,
    fastDelivery: true,
  },
  {
    id: 8,
    slug: 'brown-leather-handbag',
    name: 'حقيبة يد جلد طبيعي بني',
    brand: 'حازم أكسسوار',
    category: 'bags',
    price: 349,
    oldPrice: 469,
    rating: 4.7,
    reviews: 141,
    image: '/generated/product-bag.jpg',
    badge: 'إصدار محدود',
    colors: [
      { name: 'بني', hex: '#7A5136' },
      { name: 'أسود', hex: '#171717' },
    ],
    sizes: ONE_SIZE,
    description:
      'حقيبة يد بهيكل متماسك من الجلد الطبيعي، بمقبض علوي وحزام كتف قابل للفك. تتسع للأساسيات اليومية مع جيب داخلي بسحّاب.',
    features: ['جلد طبيعي مدبوغ', 'حزام كتف قابل للفك', 'جيب داخلي بسحّاب', 'أجزاء معدنية مطلية'],
    stock: 9,
    sold: 322,
    fastDelivery: false,
  },
  {
    id: 9,
    slug: 'kids-denim-jacket',
    name: 'جاكيت جينز أطفال بياقة صوفية',
    brand: 'حازم كيدز',
    category: 'kids',
    price: 129,
    oldPrice: 169,
    rating: 4.6,
    reviews: 88,
    image: '/generated/product-kids.jpg',
    colors: [
      { name: 'أزرق', hex: '#5B7BA6' },
      { name: 'رمادي', hex: '#8E9499' },
    ],
    sizes: ['4 سنوات', '6 سنوات', '8 سنوات', '10 سنوات'],
    description:
      'جاكيت جينز دافئ بياقة صوفية ناعمة، بأزرار كبيرة سهلة على الأطفال وجيوب أمامية. خامة متينة تتحمّل اللعب اليومي.',
    features: ['قطن جينز متين', 'ياقة صوفية دافئة', 'أزرار سهلة الاستخدام', 'قابل للغسل المتكرر'],
    stock: 37,
    sold: 540,
    fastDelivery: true,
  },
  {
    id: 10,
    slug: 'silk-printed-scarf',
    name: 'وشاح حرير مطبوع هندسي',
    brand: 'حازم أكسسوار',
    category: 'accessories',
    price: 89,
    oldPrice: 129,
    rating: 4.5,
    reviews: 203,
    image: '/generated/product-scarf.jpg',
    colors: [
      { name: 'طيني', hex: '#C0714F' },
      { name: 'ذهبي', hex: '#C6A15B' },
    ],
    sizes: ONE_SIZE,
    description:
      'وشاح حرير بطبعة هندسية بدرجات الطيني والرملي، بحواف مخيطة يدوياً. خفيف وناعم على البشرة، يضيف لمسة أنيقة لأي إطلالة.',
    features: ['حرير مخلوط', 'حواف مخيطة يدوياً', 'قياس 90×90 سم', 'يأتي في علبة هدية'],
    stock: 61,
    sold: 1320,
    fastDelivery: true,
  },
  {
    id: 11,
    slug: 'black-leather-jacket',
    name: 'جاكيت جلد أسود بسحّابات',
    brand: 'حازم مان',
    category: 'men',
    price: 599,
    oldPrice: 799,
    rating: 4.9,
    reviews: 74,
    image: '/generated/product-leather.jpg',
    badge: 'قطعة مميزة',
    colors: [{ name: 'أسود', hex: '#141414' }],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'جاكيت جلد صناعي عالي الجودة بتصميم كلاسيكي، بسحّابات معدنية وياقة مطوية وجيوب جانبية. بطانة داخلية دافئة تجعله مناسباً لأجواء الشتاء.',
    features: ['جلد صناعي عالي الكثافة', 'بطانة داخلية دافئة', 'سحّابات معدنية متينة', 'قصّة مستقيمة'],
    stock: 7,
    sold: 188,
    fastDelivery: false,
  },
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((p) => ({ ...p, key: `p${p.id}` }));

export const productByKey = (key: string): Product | undefined =>
  PRODUCTS.find((p) => p.key === key) ?? PRODUCTS.find((p) => String(p.id) === key);

export const productById = (id: number): Product | undefined => PRODUCTS.find((p) => p.id === id);

export const categoryName = (id: CategoryId): string =>
  CATEGORIES.find((c) => c.id === id)?.name ?? '';

export const REVIEWS = [
  {
    name: 'سارة ع.',
    city: 'الرياض',
    rating: 5,
    title: 'الخامة أفضل من المتوقع',
    body: 'طلبت معطف الترنش ووصل قبل الموعد بيومين. القياس مطابق لجدول المقاسات والتغليف مرتب جداً. أنصح به.',
    verified: true,
  },
  {
    name: 'عبدالله م.',
    city: 'جدة',
    rating: 5,
    title: 'خدمة سريعة',
    body: 'السنيكرز مريح جداً للوقوف الطويل، والمقاس مضبوط. تواصلت مع الدعم لتغيير المقاس وتم الأمر بدون تعقيد.',
    verified: true,
  },
  {
    name: 'نورة ح.',
    city: 'الدمام',
    rating: 4,
    title: 'جودة تستحق السعر',
    body: 'العباية قماشها خفيف وما يشف، التطريز نظيف. أتمنى فقط توفر ألوان أكثر.',
    verified: true,
  },
  {
    name: 'محمد ك.',
    city: 'الكويت',
    rating: 5,
    title: 'تجربة تسوّق مريحة',
    body: 'البليزر قصّته ممتازة ووصل مغلّف بشكل احترافي. سأكرر الشراء.',
    verified: true,
  },
];
