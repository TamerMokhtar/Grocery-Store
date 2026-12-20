/** CONTAINER component: wires the presentational ProductCard to Redux + the cart hook. */
import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleWishlist } from '../../features/wishlist/wishlistSlice';
import { useCart } from '../../hooks/useCart';
import type { Product } from '../../types';
import { ProductCard } from './ProductCard';

export function ProductCardContainer({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const { quantityOf, add, changeQuantity } = useCart();
  const wished = useAppSelector((s) => s.wishlist.ids.includes(product.id));

  const onAdd = useCallback((p: Product) => add(p, 1), [add]);
  const onToggleWish = useCallback((p: Product) => dispatch(toggleWishlist(p.id)), [dispatch]);

  return (
    <ProductCard
      product={product}
      quantityInCart={quantityOf(product.id)}
      wished={wished}
      onAdd={onAdd}
      onQuantityChange={changeQuantity}
      onToggleWish={onToggleWish}
    />
  );
}
