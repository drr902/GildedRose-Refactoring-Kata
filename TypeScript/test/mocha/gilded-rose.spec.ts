import { expect } from 'chai';
import { Item, GildedRose } from '@/gilded-rose';

// Smoke checks for the Mocha runner. Detailed characterization lives in test/jest/gilded-rose.spec.ts.
describe('Gilded Rose', () => {
  it('lowers sell-in and quality of an ordinary item, keeping its name', () => {
    const gildedRose = new GildedRose([new Item('foo', 5, 10)]);
    const items = gildedRose.updateQuality();
    expect(items[0].name).to.equal('foo');
    expect(items[0].sellIn).to.equal(4);
    expect(items[0].quality).to.equal(9);
  });

  it('never lowers quality below 0', () => {
    const items = new GildedRose([new Item('foo', 0, 0)]).updateQuality();
    expect(items[0].sellIn).to.equal(-1);
    expect(items[0].quality).to.equal(0);
  });

  it('leaves Sulfuras unchanged', () => {
    const items = new GildedRose([new Item('Sulfuras, Hand of Ragnaros', 0, 80)]).updateQuality();
    expect(items[0].sellIn).to.equal(0);
    expect(items[0].quality).to.equal(80);
  });

  it('updates items in place and returns the same array', () => {
    const items = [new Item('Aged Brie', 2, 0)];
    const result = new GildedRose(items).updateQuality();
    expect(result).to.equal(items);
    expect(items[0].sellIn).to.equal(1);
    expect(items[0].quality).to.equal(1);
  });
});
