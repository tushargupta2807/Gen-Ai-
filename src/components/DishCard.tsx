import { useState } from 'react';
import { Minus, Plus, Star, Utensils } from 'lucide-react';
import { Dish } from '../types/restaurant';

interface DishCardProps {
  dish: Dish;
  quantityInCart: number;
  onAdd: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
}

export function DishCard({
  dish,
  quantityInCart,
  onAdd,
  onUpdateQty,
}: DishCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E6DAC8] bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_-10px_rgba(74,14,23,0.16)]">
      {/* Dish photo container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3ECE1]">
        {!imgError ? (
          <img
            src={dish.image}
            alt={`${dish.name} — ${dish.category} dish at Spice Garden`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={{ objectPosition: dish.imagePosition || 'center' }}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#4A0E17] to-[#7A1C24] p-4 text-center text-[#FAF6F0]">
            <Utensils className="mb-2 h-8 w-8 text-[#F3C874]" aria-hidden="true" />
            <span className="font-serif text-base font-semibold">{dish.name}</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean zero-pill metadata row */}
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[#6B5054]">
          <div className="flex items-center gap-2">
            {/* Indian FSSAI Veg / Non-Veg Symbol */}
            <span
              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                dish.isVeg ? 'border-emerald-700' : 'border-[#991B1B]'
              }`}
              title={dish.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  dish.isVeg ? 'bg-emerald-700' : 'bg-[#991B1B]'
                }`}
              />
            </span>
            <span className="font-medium">
              {dish.isVeg ? 'Veg' : 'Non-Veg'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{dish.prepTime}</span>
          </div>

          <div
            className="flex items-center gap-1 font-semibold text-[#2B060C] tabular-nums"
            aria-label={`Rated ${dish.rating} out of 5`}
          >
            <Star
              className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]"
              aria-hidden="true"
            />
            <span>{dish.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg font-semibold leading-snug text-[#2B060C]">
          {dish.name}
        </h3>

        {/* Description */}
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#5C4448]">
          {dish.description}
        </p>

        {/* Price & Action Footer */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F3ECE1] pt-3.5">
          <div>
            <span className="text-lg font-bold text-[#4A0E17] tabular-nums">
              ₹{dish.price}
            </span>
          </div>

          {quantityInCart === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(dish)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#7A1C24] px-4 py-2 text-sm font-semibold text-[#FAF6F0] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#5E141B] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              Add to Cart
            </button>
          ) : (
            <div
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#7A1C24] bg-[#FAF6F0]"
              aria-label={`${dish.name} quantity controls`}
            >
              <button
                type="button"
                onClick={() => onUpdateQty(dish.id, -1)}
                aria-label={`Decrease ${dish.name} quantity`}
                className="inline-flex h-11 w-10 items-center justify-center rounded-l-lg text-[#7A1C24] transition-colors hover:bg-[#7A1C24] hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-[#D97706]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-[28px] text-center text-sm font-bold text-[#2B060C] tabular-nums">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQty(dish.id, 1)}
                aria-label={`Increase ${dish.name} quantity`}
                className="inline-flex h-11 w-10 items-center justify-center rounded-r-lg text-[#7A1C24] transition-colors hover:bg-[#7A1C24] hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-[#D97706]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
