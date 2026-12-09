import {
  LuTarget, LuHouse, LuCar, LuPlane, LuLaptop, LuSmartphone, LuGraduationCap, LuGem, LuTreePalm,
  LuShieldCheck, LuGift, LuWallet, LuUtensils, LuCarTaxiFront, LuBedDouble, LuTicket, LuShoppingCart,
  LuLightbulb, LuShoppingBag, LuReceipt, LuPackage, LuSofa, LuHeart, LuBuilding2, LuBeer, LuUsers,
  LuBanknote, LuLandmark, LuGlobe, LuCreditCard, LuBriefcase, LuTrendingUp, LuBus, LuClapperboard,
  LuPill, LuScale, LuClipboardList, LuShapes,
} from "react-icons/lu";

/*
 * One icon language for the whole app: Lucide (outline, 2px stroke, rounded caps).
 *
 * Goals, groups, split categories and payment methods store an emoji string in the database
 * (and the mobile app reads the same values), so the stored value is NOT changed – it is only
 * drawn as the matching Lucide icon here.
 */
const EMOJI_TO_ICON = {
  "🎯": LuTarget, "🏠": LuHouse, "🚗": LuCar, "✈️": LuPlane, "💻": LuLaptop, "📱": LuSmartphone,
  "🎓": LuGraduationCap, "💍": LuGem, "🏖️": LuTreePalm, "🛡️": LuShieldCheck, "🎁": LuGift, "💰": LuWallet,
  "🍔": LuUtensils, "🚕": LuCarTaxiFront, "🏨": LuBedDouble, "🎟️": LuTicket, "🛒": LuShoppingCart,
  "💡": LuLightbulb, "🛍️": LuShoppingBag, "🧾": LuReceipt, "📦": LuPackage, "🛋️": LuSofa, "💑": LuHeart,
  "🏢": LuBuilding2, "🍻": LuBeer, "👥": LuUsers, "💵": LuBanknote, "🏦": LuLandmark, "🌐": LuGlobe,
  "💳": LuCreditCard, "💼": LuBriefcase, "📈": LuTrendingUp, "🚌": LuBus, "🎬": LuClapperboard,
  "💊": LuPill, "⚖️": LuScale, "📋": LuClipboardList,
};

// Draws a stored emoji value as a Lucide icon. Unknown emoji fall back to a neutral shape.
export const EmojiIcon = ({ emoji, className = "" }) => {
  const Icon = EMOJI_TO_ICON[emoji] || LuShapes;
  return <Icon className={className} aria-hidden="true" />;
};

// Same keyword rules the app always used to guess a category from its name/title.
const CATEGORY_RULES = [
  [/salary|wage|job|payroll|stipend/i, LuBriefcase],
  [/freelance|business|client|project/i, LuLaptop],
  [/invest|stock|mutual|interest|dividend|crypto/i, LuTrendingUp],
  [/gift|bonus|cashback|reward/i, LuGift],
  [/food|dining|restaurant|grocer|swiggy|zomato|cafe|coffee|lunch|dinner|snack/i, LuUtensils],
  [/transport|fuel|petrol|diesel|uber|ola|taxi|\b(bus|cab|metro|auto)\b/i, LuBus],
  [/shop|cloth|amazon|flipkart|myntra|store|mall/i, LuShoppingBag],
  [/rent|home|house|flat|room|pg|emi/i, LuHouse],
  [/bill|electric|water|gas|internet|wifi|recharge|phone|utility/i, LuLightbulb],
  [/entertain|movie|netflix|prime|hotstar|game|cinema/i, LuClapperboard],
  [/health|medic|doctor|pharm|hospital|gym|fitness/i, LuPill],
  [/educat|course|book|school|college|fee|tuition/i, LuGraduationCap],
  [/travel|trip|flight|hotel|vacation|tour/i, LuPlane],
];

export const CategoryIcon = ({ text = "", type = "expense", className = "" }) => {
  const match = CATEGORY_RULES.find(([re]) => re.test(text));
  const Icon = match ? match[1] : type === "income" ? LuWallet : LuReceipt;
  return <Icon className={className} aria-hidden="true" />;
};
