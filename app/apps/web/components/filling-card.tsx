"use client";

/**
 * Начинка торта на заказ — общий код для «Вкуса изнутри» на главной и блока
 * «Начинки» страницы «Торты на заказ» (008b). Раскладки у блоков разные (на главной
 * нумерованный список с одним большим фото, на странице — сетка карточек), поэтому
 * общие здесь фото начинки (`FillingPhoto`) и карточка сетки (`FillingCard`).
 */

import { ArrowUpRight, X } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { Picture, Tag } from "@/components/ui";
import { imageUrl, type CakeFilling } from "@/lib/api";
import { typograf } from "@/lib/format";

const priceFormat = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function pricePerKg(filling: CakeFilling) {
  return `${priceFormat.format(Number(filling.price_per_kg))}/кг`;
}

function FillingTags({ labels, className }: { labels: string[]; className: string }) {
  if (labels.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {labels.map((label) => (
        <li key={label}>
          <Tag>{label}</Tag>
        </li>
      ))}
    </ul>
  );
}

/** Фото начинки на всю площадь родителя; без фото — ничего (плашку даёт родитель). */
export function FillingPhoto({
  filling,
  sizes,
  className = "",
  decorative = false,
}: {
  filling: CakeFilling;
  sizes: string;
  className?: string;
  /** Фото в стопке, где видно одно: у скрытых пустой alt */
  decorative?: boolean;
}) {
  const src = imageUrl(filling.image_key);
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={decorative ? "" : filling.name}
      fill
      sizes={sizes}
      quality={90}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Карточка сетки «Начинки» по кадру custom-cakes.png: фото 1:1, название Forum,
 * короткое описание и метки состава («СНИЖЕННЫЙ САХАР»).
 */
export function FillingCard({
  filling,
  onOpen,
  priority = false,
}: {
  filling: CakeFilling;
  onOpen: () => void;
  priority?: boolean;
}) {
  return (
    <article className="group relative flex h-full flex-col">
      <Picture
        storageKey={filling.image_key}
        alt={filling.name}
        ratio="1/1"
        sizes="(min-width: 1280px) 336px, (min-width: 640px) 45vw, 92vw"
        priority={priority}
        placeholderLabel={filling.name}
      />
      <h3 className="mt-[14px] font-display text-[22px] leading-[30px] text-ink">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpen}
          className="cursor-pointer text-left wrap-anywhere transition-colors after:absolute after:inset-0 group-hover:text-accent focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
        >
          {typograf(filling.name)}
        </button>
      </h3>
      <p className="mt-[7px] line-clamp-2 text-[14px] leading-5 wrap-anywhere text-ink-muted">
        {typograf(filling.short_description)}
      </p>
      <FillingTags labels={filling.dietary_labels} className="mt-[9px]" />
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <p className="text-[16px] font-semibold text-ink tabular-nums">{pricePerKg(filling)}</p>
        <ArrowUpRight aria-hidden="true" size={18} className="shrink-0 text-accent" />
      </div>
    </article>
  );
}

export function FillingDetailsDialog({
  filling,
  onClose,
}: {
  filling: CakeFilling | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const photo = imageUrl(filling?.image_key);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !filling) return;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
    };
  }, [filling]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      aria-labelledby={titleId}
      className={`fixed inset-0 m-auto max-h-none w-[calc(100%-2rem)] overflow-hidden bg-canvas text-ink shadow-lg backdrop:bg-night/70 ${photo ? "max-w-[880px]" : "max-w-[560px]"}`}
    >
      {filling ? (
        <>
          <button
            type="button"
            aria-label="Закрыть"
            onClick={() => ref.current?.close()}
            className="absolute top-3 right-3 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-line bg-canvas text-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X aria-hidden="true" size={22} />
          </button>
          <div
            data-lenis-prevent
            className={`max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain ${photo ? "md:grid md:grid-cols-2" : ""}`}
          >
            {photo ? (
              <div className="relative aspect-square max-h-[45dvh] self-start bg-photo md:max-h-none">
                <Image src={photo} alt={filling.name} fill unoptimized className="object-contain" />
              </div>
            ) : null}
            <div className="min-w-0 px-6 pt-14 pb-7 sm:px-8 sm:pb-9">
              <h2
                id={titleId}
                className="font-display text-[30px] leading-none wrap-anywhere sm:text-[38px]"
              >
                {typograf(filling.name)}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line text-ink-muted">
                {typograf(filling.description || filling.short_description)}
              </p>
              <FillingTags labels={filling.dietary_labels} className="mt-5" />
              <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-2 border-t border-line pt-4">
                <p className="text-xl font-semibold tabular-nums">{pricePerKg(filling)}</p>
                <p className="text-sm text-ink-muted">
                  {filling.is_available ? "В наличии" : "Нет в наличии"}
                </p>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
