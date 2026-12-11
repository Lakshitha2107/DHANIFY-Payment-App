import React from 'react';
import { Award, Copy, Gift, CheckCircle2, ArrowRight, Sparkles, Ticket } from 'lucide-react';
import { motion } from 'motion/react';
import { useDhanify } from '../context/DhanifyContext';
import { VOUCHER_CATALOG } from '../data/demoData';
import { formatDateShort, formatINR } from '../utils/formatters';

export const RewardsPage: React.FC = () => {
  const {
    cashbackBalance,
    rewardPoints,
    scratchCards,
    redeemedVouchers,
    offers,
    badges,
    redeemCashbackToWallet,
    claimOffer,
    scratchCardById,
    redeemPointsForVoucher,
    showToast,
  } = useDhanify();

  return (
    <div className="space-y-6">
      {/* Top Rewards Banner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-[#101426] text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="text-sm text-slate-300">Redeemable Cashback Balance</p>
            <p className="mt-2 text-4xl font-bold font-mono tabular-nums text-[#38D9A9]">
              {formatINR(cashbackBalance)}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Transfer directly to your Dhanify Wallet with zero minimum threshold.
            </p>
          </div>

          <button
            type="button"
            disabled={cashbackBalance <= 0}
            onClick={redeemCashbackToWallet}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#38D9A9] hover:bg-[#2EC99B] disabled:opacity-40 text-[#101426] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Transfer to Wallet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Dhanify Reward Points</p>
              <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                {rewardPoints.toLocaleString('en-IN')}{' '}
                <span className="text-sm font-sans font-medium text-slate-400">pts</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Equivalent store value:{' '}
                <span className="font-mono font-semibold">
                  {formatINR(Math.round(rewardPoints * 0.25), false)}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Scratch Cards Ready</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#7558F5]">
                {scratchCards.filter((c) => !c.scratched).length}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E7F2] dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Earn 1 Dhanify Point for every ₹50 transferred</span>
            <span className="font-semibold text-[#101426] dark:text-white">
              {badges.filter((b) => b.unlocked).length}/{badges.length} Badges Unlocked
            </span>
          </div>
        </section>
      </div>

      {/* Interactive Scratch & Win Cards */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#101426] dark:text-white">
            Scratch & Win Cards
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tap any sealed card to reveal instant cashback and Dhanify Points
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {scratchCards.map((card) => (
            <motion.div
              key={card.id}
              whileHover={!card.scratched ? { y: -2 } : undefined}
              className={`rounded-2xl p-5 border flex flex-col justify-between min-h-[168px] ${
                card.scratched
                  ? 'bg-white dark:bg-[#151A30] border-[#38D9A9]/40'
                  : 'bg-gradient-to-br from-[#101426] via-[#1C2142] to-[#3B268F] text-white border-white/10'
              }`}
            >
              {card.scratched ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#189E77] dark:text-[#38D9A9]">
                      Claimed
                    </span>
                    <Gift className="w-4 h-4 text-[#38D9A9]" />
                  </div>
                  <div className="my-2">
                    <p className="text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                      +{formatINR(card.cashbackAmount, false)}
                    </p>
                    <p className="text-xs font-mono text-[#7558F5] mt-0.5">
                      +{card.pointsBonus} Dhanify Points
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{card.title}</p>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Scratch Card</span>
                    <Sparkles className="w-4 h-4 text-[#38D9A9]" />
                  </div>
                  <div className="my-2">
                    <p className="text-base font-semibold">{card.title}</p>
                    <p className="text-xs text-slate-300 mt-0.5">{card.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => scratchCardById(card.id)}
                    className="w-full py-2.5 rounded-xl bg-[#38D9A9] hover:bg-[#2EC99B] text-[#101426] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Tap to Scratch
                  </button>
                </>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Dhanify Points Voucher Store */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#101426] dark:text-white">
              Dhanify Points Store
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Redeem points for instant brand gift cards · Available:{' '}
              <span className="font-mono font-semibold text-[#7558F5]">
                {rewardPoints.toLocaleString('en-IN')} pts
              </span>
            </p>
          </div>
          <Ticket className="w-5 h-5 text-[#7558F5]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VOUCHER_CATALOG.map((voucher) => {
            const canAfford = rewardPoints >= voucher.pointsCost;
            return (
              <div
                key={voucher.id}
                className="p-4 rounded-xl border border-[#E4E7F2] dark:border-white/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div
                    style={{ backgroundColor: `${voucher.accentColor}15`, color: voucher.accentColor }}
                    className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold"
                  >
                    {voucher.brand}
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-[#101426] dark:text-white">
                    {voucher.title}
                  </h3>
                  <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                    {voucher.pointsCost.toLocaleString('en-IN')} pts
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => redeemPointsForVoucher(voucher)}
                  className="w-full py-2 rounded-lg bg-[#7558F5] hover:bg-[#6344EE] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {canAfford ? 'Redeem Voucher' : 'Insufficient Points'}
                </button>
              </div>
            );
          })}
        </div>

        {redeemedVouchers.length > 0 && (
          <div className="pt-4 border-t border-[#E4E7F2] dark:border-white/10 space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Your Redeemed Gift Cards
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {redeemedVouchers.map((rv) => (
                <div
                  key={rv.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                      {rv.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {rv.brand} · {formatDateShort(rv.redeemedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(rv.code).catch(() => {});
                      showToast(`Copied voucher ${rv.code}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#101426] border border-[#E4E7F2] dark:border-white/15 font-mono text-xs font-semibold text-[#7558F5] shrink-0 cursor-pointer"
                  >
                    <span>{rv.code}</span>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Achievement Badges */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-[#101426] dark:text-white">
              Achievement Badges
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Complete smart payment habits to unlock bonus points
            </p>
          </div>
          <Award className="w-5 h-5 text-[#7558F5]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => {
            const pct = Math.min(100, Math.round((badge.progress / badge.target) * 100));
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border ${
                  badge.unlocked
                    ? 'border-[#38D9A9]/40 bg-[#38D9A9]/5'
                    : 'border-[#E4E7F2] dark:border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[#7558F5]">
                    +{badge.pointsReward} pts
                  </span>
                  {badge.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#189E77] dark:text-[#38D9A9]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Unlocked</span>
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-slate-400">{pct}%</span>
                  )}
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-[#101426] dark:text-white">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {badge.description}
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      badge.unlocked ? 'bg-[#38D9A9]' : 'bg-[#7558F5]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Available Offers */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#101426] dark:text-white">
            Featured Merchant Offers
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Activate offers before checkout to earn instant cashback
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#7558F5]">{offer.merchant}</span>
                  <span>Valid till {offer.validTill}</span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-[#101426] dark:text-white">
                  {offer.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {offer.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E4E7F2] dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(offer.code).catch(() => {});
                    showToast(`Copied promo code ${offer.code}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 font-mono text-xs font-semibold text-[#101426] dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  <span>{offer.code}</span>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {offer.claimed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#189E77] dark:text-[#38D9A9]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Activated</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => claimOffer(offer.id)}
                    className="px-4 py-1.5 rounded-lg bg-[#7558F5] hover:bg-[#6344EE] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Activate Offer
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
