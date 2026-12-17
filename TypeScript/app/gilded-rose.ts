export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';

/** Daily updates never push quality below this value. */
const MIN_QUALITY = 0;
/** Daily updates never push quality above this value (Sulfuras is never updated). */
const MAX_QUALITY = 50;
/** Once sellIn drops below this day, the sell-by date has passed. */
const SELL_BY_DAY = 0;
/** Backstage passes gain an extra point of quality while sellIn is below this (10 days or less). */
const BACKSTAGE_FIRST_BONUS_BEFORE_DAY = 11;
/** Backstage passes gain a second extra point while sellIn is below this (5 days or less). */
const BACKSTAGE_SECOND_BONUS_BEFORE_DAY = 6;

type ItemUpdater = (item: Item) => void;

function increaseQuality(item: Item): void {
  if (item.quality < MAX_QUALITY) {
    item.quality = item.quality + 1;
  }
}

function decreaseQuality(item: Item): void {
  if (item.quality > MIN_QUALITY) {
    item.quality = item.quality - 1;
  }
}

function ageOneDay(item: Item): void {
  item.sellIn = item.sellIn - 1;
}

function isPastSellByDate(item: Item): boolean {
  return item.sellIn < SELL_BY_DAY;
}

/** Ordinary items (including "Conjured" items for now) lose 1 quality a day, 2 after the sell-by date. */
function updateOrdinaryItem(item: Item): void {
  decreaseQuality(item);
  ageOneDay(item);
  if (isPastSellByDate(item)) {
    decreaseQuality(item);
  }
}

/** Aged Brie gains 1 quality a day, 2 after the sell-by date. */
function updateAgedBrie(item: Item): void {
  increaseQuality(item);
  ageOneDay(item);
  if (isPastSellByDate(item)) {
    increaseQuality(item);
  }
}

/** Backstage passes gain 1, 2 or 3 quality as the concert nears, then drop to 0 after it. */
function updateBackstagePasses(item: Item): void {
  increaseQuality(item);
  if (item.sellIn < BACKSTAGE_FIRST_BONUS_BEFORE_DAY) {
    increaseQuality(item);
  }
  if (item.sellIn < BACKSTAGE_SECOND_BONUS_BEFORE_DAY) {
    increaseQuality(item);
  }
  ageOneDay(item);
  if (isPastSellByDate(item)) {
    // Drops to 0. Kept as `quality - quality` so that it matches the original exactly, even for non-finite input.
    item.quality = item.quality - item.quality;
  }
}

/** Sulfuras is legendary: it is never sold and its quality never changes. */
function updateSulfuras(_item: Item): void {}

const UPDATERS_BY_NAME: Record<string, ItemUpdater> = {
  [AGED_BRIE]: updateAgedBrie,
  [BACKSTAGE_PASSES]: updateBackstagePasses,
  [SULFURAS]: updateSulfuras,
};

function updaterFor(item: Item): ItemUpdater {
  return Object.prototype.hasOwnProperty.call(UPDATERS_BY_NAME, item.name)
    ? UPDATERS_BY_NAME[item.name]
    : updateOrdinaryItem;
}

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      updaterFor(item)(item);
    }

    return this.items;
  }
}
