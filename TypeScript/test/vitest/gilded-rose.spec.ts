import { Item, GildedRose } from '@/gilded-rose';

// Smoke checks for the Vitest runner. Detailed characterization lives in test/jest/gilded-rose.spec.ts.
describe('Gilded Rose', () => {
  it('lowers sell-in and quality of an ordinary item, keeping its name', () => {
    const gildedRose = new GildedRose([new Item('foo', 5, 10)]);
    const items = gildedRose.updateQuality();
    expect(items[0].name).toBe('foo');
    expect(items[0].sellIn).toBe(4);
    expect(items[0].quality).toBe(9);
  });

  it('never lowers quality below 0', () => {
    const items = new GildedRose([new Item('foo', 0, 0)]).updateQuality();
    expect(items[0].sellIn).toBe(-1);
    expect(items[0].quality).toBe(0);
  });

  it('leaves Sulfuras unchanged', () => {
    const items = new GildedRose([new Item('Sulfuras, Hand of Ragnaros', 0, 80)]).updateQuality();
    expect(items[0].sellIn).toBe(0);
    expect(items[0].quality).toBe(80);
  });

  it('updates items in place and returns the same array', () => {
    const items = [new Item('Aged Brie', 2, 0)];
    const result = new GildedRose(items).updateQuality();
    expect(result).toBe(items);
    expect(items[0].sellIn).toBe(1);
    expect(items[0].quality).toBe(1);
  });
});
