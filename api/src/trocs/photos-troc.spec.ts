import { describe, expect, it } from 'vitest';
import { photosTroc } from './photos-troc.js';

describe('photosTroc', () => {
  it('lit la liste JSON des photos et ignore le reste', () => {
    expect(photosTroc({ photoCles: ['a.jpg', 'b.webp'] })).toEqual(['a.jpg', 'b.webp']);
    expect(photosTroc({ photoCles: ['a.jpg', 3, null] })).toEqual(['a.jpg']);
    expect(photosTroc({ photoCles: null })).toEqual([]);
    expect(photosTroc({ photoCles: {} })).toEqual([]);
  });
});
