import { Item, GildedRose } from '@/gilded-rose';

/**
 * Characterization tests: these pin down the behaviour of the existing
 * `updateQuality` implementation (see GildedRoseRequirements.md) so it can be
 * refactored safely. Each case runs a single day unless stated otherwise.
 */

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const ORDINARY = '+5 Dexterity Vest';

function updateOnce(name: string, sellIn: number, quality: number): Item {
  const items = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
  return items[0];
}

function updateDays(item: Item, days: number): Item {
  const gildedRose = new GildedRose([item]);
  for (let day = 0; day < days; day++) {
    gildedRose.updateQuality();
  }
  return item;
}

describe('Gilded Rose', () => {
  describe('ordinary items', () => {
    test.each`
      sellIn | quality | expectedSellIn | expectedQuality | scenario
      ${5}   | ${10}   | ${4}           | ${9}            | ${'before the sell-by date quality drops by 1'}
      ${1}   | ${10}   | ${0}           | ${9}            | ${'at sell-in 1 quality still drops by 1'}
      ${0}   | ${10}   | ${-1}          | ${8}            | ${'at sell-in 0 quality drops twice as fast'}
      ${-1}  | ${10}   | ${-2}          | ${8}            | ${'below sell-in 0 quality drops twice as fast'}
      ${-10} | ${10}   | ${-11}         | ${8}            | ${'well past the sell-by date quality drops twice as fast'}
    `('$scenario (sellIn $sellIn, quality $quality)', ({ sellIn, quality, expectedSellIn, expectedQuality }) => {
      const item = updateOnce(ORDINARY, sellIn, quality);

      expect(item.name).toBe(ORDINARY);
      expect(item.sellIn).toBe(expectedSellIn);
      expect(item.quality).toBe(expectedQuality);
    });

    test.each`
      sellIn | quality | expectedSellIn | expectedQuality
      ${5}   | ${0}    | ${4}           | ${0}
      ${0}   | ${0}    | ${-1}          | ${0}
      ${0}   | ${1}    | ${-1}          | ${0}
      ${-3}  | ${0}    | ${-4}          | ${0}
    `('quality never drops below 0 (sellIn $sellIn, quality $quality)', ({ sellIn, quality, expectedSellIn, expectedQuality }) => {
      const item = updateOnce(ORDINARY, sellIn, quality);

      expect(item.sellIn).toBe(expectedSellIn);
      expect(item.quality).toBe(expectedQuality);
    });

    it('stays at the quality floor over many days', () => {
      const item = updateDays(new Item(ORDINARY, 3, 6), 10);

      expect(item.sellIn).toBe(-7);
      expect(item.quality).toBe(0);
    });

    it('currently degrades "Conjured" items like ordinary items (not yet implemented)', () => {
      const item = updateOnce('Conjured Mana Cake', 3, 6);

      expect(item.sellIn).toBe(2);
      expect(item.quality).toBe(5);
    });
  });

  describe('Aged Brie', () => {
    test.each`
      sellIn | quality | expectedSellIn | expectedQuality | scenario
      ${2}   | ${0}    | ${1}           | ${1}            | ${'before expiry quality increases by 1'}
      ${1}   | ${10}   | ${0}           | ${11}           | ${'at sell-in 1 quality increases by 1'}
      ${0}   | ${10}   | ${-1}          | ${12}           | ${'at expiry quality increases by 2'}
      ${-5}  | ${10}   | ${-6}          | ${12}           | ${'after expiry quality increases by 2'}
    `('$scenario (sellIn $sellIn, quality $quality)', ({ sellIn, quality, expectedSellIn, expectedQuality }) => {
      const item = updateOnce(AGED_BRIE, sellIn, quality);

      expect(item.sellIn).toBe(expectedSellIn);
      expect(item.quality).toBe(expectedQuality);
    });

    test.each`
      sellIn | quality | expectedSellIn | expectedQuality
      ${5}   | ${50}   | ${4}           | ${50}
      ${5}   | ${49}   | ${4}           | ${50}
      ${0}   | ${49}   | ${-1}          | ${50}
      ${-1}  | ${50}   | ${-2}          | ${50}
    `('quality never rises above 50 (sellIn $sellIn, quality $quality)', ({ sellIn, quality, expectedSellIn, expectedQuality }) => {
      const item = updateOnce(AGED_BRIE, sellIn, quality);

      expect(item.sellIn).toBe(expectedSellIn);
      expect(item.quality).toBe(expectedQuality);
    });

    it('stays at the quality ceiling over many days', () => {
      const item = updateDays(new Item(AGED_BRIE, 2, 0), 30);

      expect(item.sellIn).toBe(-28);
      expect(item.quality).toBe(50);
    });
  });

  describe('Backstage passes', () => {
    test.each`
      sellIn | quality | expectedSellIn | expectedQuality | scenario
      ${15}  | ${20}   | ${14}          | ${21}           | ${'more than 10 days out quality increases by 1'}
      ${11}  | ${20}   | ${10}          | ${21}           | ${'at sell-in 11 quality increases by 1'}
      ${10}  | ${20}   | ${9}           | ${22}           | ${'at sell-in 10 quality increases by 2'}
      ${6}   | ${20}   | ${5}           | ${22}           | ${'at sell-in 6 quality increases by 2'}
      ${5}   | ${20}   | ${4}           | ${23}           | ${'at sell-in 5 quality increases by 3'}
      ${1}   | ${20}   | ${0}           | ${23}           | ${'at sell-in 1 quality increases by 3'}
      ${0}   | ${20}   | ${-1}          | ${0}            | ${'at sell-in 0 (concert day passes) quality drops to 0'}
      ${-1}  | ${20}   | ${-2}          | ${0}            | ${'after the concert quality is 0'}
    `('$scenario (sellIn $sellIn, quality $quality)', ({ sellIn, quality, expectedSellIn, expectedQuality }) => {
      const item = updateOnce(BACKSTAGE_PASSES, sellIn, quality);

      expect(item.sellIn).toBe(expectedSellIn);
      expect(item.quality).toBe(expectedQuality);
    });

    test.each`
      sellIn | quality | expectedSellIn | expectedQuality
      ${11}  | ${50}   | ${10}          | ${50}
      ${10}  | ${49}   | ${9}           | ${50}
      ${10}  | ${50}   | ${9}           | ${50}
      ${6}   | ${49}   | ${5}           | ${50}
      ${5}   | ${48}   | ${4}           | ${50}
      ${5}   | ${49}   | ${4}           | ${50}
      ${1}   | ${50}   | ${0}           | ${50}
    `('quality never rises above 50 (sellIn $sellIn, quality $quality)', ({ sellIn, quality, expectedSellIn, expectedQuality }) => {
      const item = updateOnce(BACKSTAGE_PASSES, sellIn, quality);

      expect(item.sellIn).toBe(expectedSellIn);
      expect(item.quality).toBe(expectedQuality);
    });

    it('drops from the ceiling to 0 once the concert has passed', () => {
      const item = updateOnce(BACKSTAGE_PASSES, 0, 50);

      expect(item.sellIn).toBe(-1);
      expect(item.quality).toBe(0);
    });

    it('stays at 0 on later days after the concert', () => {
      const item = updateDays(new Item(BACKSTAGE_PASSES, 0, 20), 3);

      expect(item.sellIn).toBe(-3);
      expect(item.quality).toBe(0);
    });

    it('follows the full countdown from 11 days to after the concert', () => {
      const pass = new Item(BACKSTAGE_PASSES, 11, 0);
      const gildedRose = new GildedRose([pass]);
      const history: Array<[number, number]> = [];

      for (let day = 0; day < 12; day++) {
        gildedRose.updateQuality();
        history.push([pass.sellIn, pass.quality]);
      }

      expect(history).toEqual([
        [10, 1],
        [9, 3],
        [8, 5],
        [7, 7],
        [6, 9],
        [5, 11],
        [4, 14],
        [3, 17],
        [2, 20],
        [1, 23],
        [0, 26],
        [-1, 0],
      ]);
    });
  });

  describe('Sulfuras, Hand of Ragnaros', () => {
    test.each`
      sellIn
      ${5}
      ${0}
      ${-1}
    `('keeps quality 80 and sell-in $sellIn unchanged', ({ sellIn }) => {
      const item = updateOnce(SULFURAS, sellIn, 80);

      expect(item.name).toBe(SULFURAS);
      expect(item.sellIn).toBe(sellIn);
      expect(item.quality).toBe(80);
    });

    it('never changes over many days', () => {
      const item = updateDays(new Item(SULFURAS, 0, 80), 30);

      expect(item.sellIn).toBe(0);
      expect(item.quality).toBe(80);
    });
  });

  describe('inventory', () => {
    it('returns an empty array when created without items', () => {
      expect(new GildedRose().updateQuality()).toEqual([]);
    });

    it('updates a mixed inventory in place and returns the same array', () => {
      const vest = new Item(ORDINARY, 10, 20);
      const brie = new Item(AGED_BRIE, 2, 0);
      const elixir = new Item('Elixir of the Mongoose', 0, 7);
      const sulfuras = new Item(SULFURAS, 0, 80);
      const pass = new Item(BACKSTAGE_PASSES, 5, 49);
      const items = [vest, brie, elixir, sulfuras, pass];
      const gildedRose = new GildedRose(items);

      const result = gildedRose.updateQuality();

      expect(result).toBe(items);
      expect(gildedRose.items).toBe(items);
      expect(result).toHaveLength(5);
      expect(result[0]).toBe(vest);
      expect(result[1]).toBe(brie);
      expect(result[2]).toBe(elixir);
      expect(result[3]).toBe(sulfuras);
      expect(result[4]).toBe(pass);
      expect(items.map(({ name, sellIn, quality }) => [name, sellIn, quality])).toEqual([
        [ORDINARY, 9, 19],
        [AGED_BRIE, 1, 1],
        ['Elixir of the Mongoose', -1, 5],
        [SULFURAS, 0, 80],
        [BACKSTAGE_PASSES, 4, 50],
      ]);
    });

    it('returns the same array on every subsequent update', () => {
      const items = [new Item(ORDINARY, 1, 1)];
      const gildedRose = new GildedRose(items);

      expect(gildedRose.updateQuality()).toBe(items);
      expect(gildedRose.updateQuality()).toBe(items);
      expect(items[0].sellIn).toBe(-1);
      expect(items[0].quality).toBe(0);
    });
  });
});
