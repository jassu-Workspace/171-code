/**
 * cryptoWeb3Algorithm.ts — Crypto, Web3 & Decentralized Finance (DEX) Resolver.
 *
 * Specializes in Web3 dApps and exchanges (Uniswap, OpenSea, Etherscan, MetaMask, Binance):
 * 1. Pairs input/output swap tokens (e.g. 1.5 ETH -> 4,820 USDC).
 * 2. Extracts slippage tolerance, gas fee estimates, and wallet connection state.
 * 3. Identifies swap execution, approval, and transaction signing buttons.
 */

export interface CryptoSwapContext {
  isCryptoElement: boolean;
  tokenIn?: string;
  tokenOut?: string;
  amountIn?: string;
  amountOut?: string;
  slippage?: string;
  gasEstimate?: string;
  walletConnected?: boolean;
  action?: 'swap' | 'approve' | 'connect-wallet' | 'sign';
}

export function extractCryptoContext(el: Element): CryptoSwapContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const text = (el.textContent || '').trim().toLowerCase();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();

  let action: 'swap' | 'approve' | 'connect-wallet' | 'sign' | undefined;
  if (text.includes('connect wallet') || aria.includes('connect wallet')) action = 'connect-wallet';
  else if (text.includes('swap') || aria.includes('swap')) action = 'swap';
  else if (text.includes('approve') || aria.includes('approve')) action = 'approve';
  else if (text.includes('sign') || text.includes('confirm transaction')) action = 'sign';

  let tokenIn: string | undefined;
  let tokenOut: string | undefined;
  let slippage: string | undefined;
  let gasEstimate: string | undefined;
  let walletConnected = false;

  if (typeof document !== 'undefined') {
    // Check wallet connection state (e.g., 0x... address present)
    const walletEl = document.querySelector('[data-testid*="wallet" i], [class*="wallet-address" i]');
    if (walletEl && walletEl.textContent && walletEl.textContent.includes('0x')) {
      walletConnected = true;
    }

    // Token Swap pair detection
    const tokenButtons = document.querySelectorAll('.token-symbol-container, [data-testid="token-select"], .token-name');
    if (tokenButtons.length >= 2) {
      tokenIn = (tokenButtons[0].textContent || '').trim().slice(0, 10);
      tokenOut = (tokenButtons[1].textContent || '').trim().slice(0, 10);
    }

    // Slippage
    const slipEl = document.querySelector('[class*="slippage" i], [data-testid="slippage-value"]');
    if (slipEl) slippage = (slipEl.textContent || '').trim().slice(0, 10);

    // Gas
    const gasEl = document.querySelector('[class*="gas" i], [data-testid="gas-fee"]');
    if (gasEl) gasEstimate = (gasEl.textContent || '').trim().slice(0, 20);
  }

  if (action || tokenIn || slippage || gasEstimate || walletConnected) {
    return {
      isCryptoElement: true,
      tokenIn: tokenIn || undefined,
      tokenOut: tokenOut || undefined,
      slippage: slippage || undefined,
      gasEstimate: gasEstimate || undefined,
      walletConnected,
      action,
    };
  }

  return null;
}
