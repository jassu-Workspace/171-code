/**
 * index.ts — Unified Export for Universal Categorized DOM Perception Suite (20 Archetypes).
 */

// Original 8 categories
export * from './universalClassifier';
export * from './ecommerceAlgorithm';
export * from './formsAndAuthAlgorithm';
export * from './codingAlgorithm';
export * from './bookingAlgorithm';
export * from './tablesAlgorithm';
export * from './socialAlgorithm';
export * from './examAlgorithm';
export * from './gisAlgorithm';

// 12 New Categories
export * from './mediaPlayerAlgorithm';
export * from './chatAndMessengerAlgorithm';
export * from './cloudDevOpsAlgorithm';
export * from './cryptoWeb3Algorithm';
export * from './realEstateAlgorithm';
export * from './jobBoardAlgorithm';
export * from './foodDeliveryAlgorithm';
export * from './healthcareAlgorithm';
export * from './auctionClassifiedsAlgorithm';
export * from './fileDriveAlgorithm';
export * from './docsAndWikiAlgorithm';
export * from './newsEditorialAlgorithm';

import { PageArchetype } from './universalClassifier';
import { extractEcommerceContext, formatProductDescriptor } from './ecommerceAlgorithm';
import { extractTravelCardContext, extractDatepickerContext } from './bookingAlgorithm';
import { extractTableCellContext, extractKanbanContext } from './tablesAlgorithm';
import { extractSocialPostContext, extractComposerContext } from './socialAlgorithm';
import { extractMcqContext } from './examAlgorithm';
import { extractGisContext } from './gisAlgorithm';
import { extractComboboxContext } from './formsAndAuthAlgorithm';

import { extractMediaPlayerContext } from './mediaPlayerAlgorithm';
import { extractChatContext } from './chatAndMessengerAlgorithm';
import { extractCloudContext } from './cloudDevOpsAlgorithm';
import { extractCryptoContext } from './cryptoWeb3Algorithm';
import { extractPropertyContext, formatPropertyDescriptor } from './realEstateAlgorithm';
import { extractJobContext, formatJobDescriptor } from './jobBoardAlgorithm';
import { extractFoodContext, formatFoodDescriptor } from './foodDeliveryAlgorithm';
import { extractHealthcareContext } from './healthcareAlgorithm';
import { extractAuctionContext, formatAuctionDescriptor } from './auctionClassifiedsAlgorithm';
import { extractFileDriveContext } from './fileDriveAlgorithm';
import { extractDocsContext } from './docsAndWikiAlgorithm';
import { extractNewsEditorialContext, formatArticleDescriptor } from './newsEditorialAlgorithm';

/**
 * Enriches an interactive element by executing active domain-specific algorithms across all 20 archetypes.
 */
export function enrichElementWithArchetypes(
  el: Element,
  activeArchetypes: Set<PageArchetype>
): { label?: string; group?: string; extraMeta?: string } {
  let label: string | undefined;
  let group: string | undefined;
  const extraParts: string[] = [];

  // --- 8 BASE ARCHETYPES ---

  // 1. E-Commerce
  if (activeArchetypes.has('ecommerce')) {
    const prod = extractEcommerceContext(el);
    if (prod) {
      group = formatProductDescriptor(prod);
      if (prod.variant) extraParts.push(`variant="${prod.variant}"`);
    }
  }

  // 2. Travel & Booking
  if (activeArchetypes.has('booking')) {
    const travel = extractTravelCardContext(el);
    if (travel) {
      const summaryParts = [travel.airline, travel.departureTime ? `${travel.departureTime} -> ${travel.arrivalTime}` : '', travel.stops, travel.price].filter(Boolean);
      if (summaryParts.length > 0) {
        group = summaryParts.join(' | ');
      }
    }
    const dp = extractDatepickerContext(el);
    if (dp) {
      if (dp.monthHeader) group = dp.monthHeader;
      if (dp.date) extraParts.push(`date="${dp.date}"`);
    }
  }

  // 3. Tables & Dashboards
  if (activeArchetypes.has('tables')) {
    const tbl = extractTableCellContext(el);
    if (tbl) {
      if (tbl.columnHeader) label = tbl.columnHeader;
      if (tbl.tableName) group = tbl.tableName;
      if (typeof tbl.rowIndex === 'number') extraParts.push(`row="${tbl.rowIndex}"`);
    }
    const kanban = extractKanbanContext(el);
    if (kanban) {
      if (kanban.columnStatus) group = `Status: ${kanban.columnStatus}`;
      if (kanban.taskTitle) label = kanban.taskTitle;
    }
  }

  // 4. Social Media
  if (activeArchetypes.has('social')) {
    const post = extractSocialPostContext(el);
    if (post) {
      if (post.author) group = `Post by ${post.author}`;
      if (post.actionType) extraParts.push(`action="${post.actionType}"`);
    }
    const comp = extractComposerContext(el);
    if (comp) {
      extraParts.push(`composer="rich-text"`);
      if (comp.placeholder) extraParts.push(`placeholder="${comp.placeholder}"`);
    }
  }

  // 5. Exam & Academic
  if (activeArchetypes.has('exam')) {
    const mcq = extractMcqContext(el);
    if (mcq) {
      if (mcq.questionText) group = `${mcq.questionNumber ? mcq.questionNumber + ': ' : ''}${mcq.questionText}`;
      if (mcq.optionLabel) label = mcq.optionLabel;
    }
  }

  // 6. GIS & Maps
  if (activeArchetypes.has('gis')) {
    const gis = extractGisContext(el);
    if (gis) {
      if (gis.controlType) extraParts.push(`gis-control="${gis.controlType}"`);
      if (gis.layerName) label = `Layer: ${gis.layerName}`;
      if (gis.telemetryMetric) label = `Telemetry: ${gis.telemetryMetric}`;
    }
  }

  // 7. Forms & Auth Combobox
  if (activeArchetypes.has('forms')) {
    const combo = extractComboboxContext(el);
    if (combo) {
      extraParts.push(`combobox="true" expanded="${combo.expanded}"`);
      if (combo.options.length > 0) {
        extraParts.push(`options="${combo.options.slice(0, 5).join(', ')}"`);
      }
    }
  }

  // --- 12 NEW ARCHETYPES ---

  // 9. Streaming & Media Players
  if (activeArchetypes.has('media_player')) {
    const media = extractMediaPlayerContext(el);
    if (media) {
      if (media.controlType) extraParts.push(`media-control="${media.controlType}"`);
      if (media.currentTime && media.duration) {
        group = `Media Player (${media.currentTime} / ${media.duration})`;
      } else {
        group = 'Media Player';
      }
    }
  }

  // 10. Real-Time Chat & Collaboration
  if (activeArchetypes.has('chat_messenger')) {
    const chat = extractChatContext(el);
    if (chat) {
      if (chat.channelName) group = `Chat: ${chat.channelName}`;
      if (chat.controlType) extraParts.push(`chat-control="${chat.controlType}"`);
      if (chat.sender && chat.messageSnippet) {
        label = `${chat.sender}: "${chat.messageSnippet}"`;
      }
    }
  }

  // 11. Cloud Computing & DevOps Consoles
  if (activeArchetypes.has('cloud_devops')) {
    const cloud = extractCloudContext(el);
    if (cloud) {
      if (cloud.resourceId) group = `Resource: ${cloud.resourceId}${cloud.region ? ` (${cloud.region})` : ''}`;
      if (cloud.statusBadge) extraParts.push(`status="${cloud.statusBadge}"`);
      if (cloud.action) extraParts.push(`cloud-action="${cloud.action}"`);
    }
  }

  // 12. Crypto, Web3 & DEX
  if (activeArchetypes.has('crypto_web3')) {
    const crypto = extractCryptoContext(el);
    if (crypto) {
      if (crypto.tokenIn && crypto.tokenOut) {
        group = `Swap: ${crypto.tokenIn} -> ${crypto.tokenOut}`;
      }
      if (crypto.slippage) extraParts.push(`slippage="${crypto.slippage}"`);
      if (crypto.action) extraParts.push(`web3-action="${crypto.action}"`);
      if (crypto.walletConnected) extraParts.push(`wallet="connected"`);
    }
  }

  // 13. Real Estate & Property
  if (activeArchetypes.has('real_estate')) {
    const prop = extractPropertyContext(el);
    if (prop) {
      group = formatPropertyDescriptor(prop);
    }
  }

  // 14. Job Boards & ATS
  if (activeArchetypes.has('job_board')) {
    const job = extractJobContext(el);
    if (job) {
      group = formatJobDescriptor(job);
    }
  }

  // 15. Food Delivery & Ordering
  if (activeArchetypes.has('food_delivery')) {
    const food = extractFoodContext(el);
    if (food) {
      group = formatFoodDescriptor(food);
    }
  }

  // 16. Healthcare & Telemedicine
  if (activeArchetypes.has('healthcare')) {
    const health = extractHealthcareContext(el);
    if (health) {
      if (health.doctorName) group = `Dr. ${health.doctorName}${health.specialty ? ` (${health.specialty})` : ''}`;
      if (health.slotTime) label = `Slot: ${health.slotTime}`;
      if (health.action) extraParts.push(`health-action="${health.action}"`);
    }
  }

  // 17. Auctions & Classified Bidding
  if (activeArchetypes.has('auction_bidding')) {
    const auction = extractAuctionContext(el);
    if (auction) {
      group = formatAuctionDescriptor(auction);
      if (auction.action) extraParts.push(`bid-action="${auction.action}"`);
    }
  }

  // 18. Cloud Drives & File Managers
  if (activeArchetypes.has('file_drive')) {
    const drive = extractFileDriveContext(el);
    if (drive) {
      if (drive.fileName) {
        group = `${drive.isFolder ? 'Folder' : 'File'}: ${drive.fileName}`;
      }
      if (drive.action) extraParts.push(`file-action="${drive.action}"`);
    }
  }

  // 19. Online Docs, Knowledge Bases & API Runners
  if (activeArchetypes.has('docs_wiki')) {
    const docs = extractDocsContext(el);
    if (docs) {
      if (docs.activeHeading) group = `Docs: ${docs.activeHeading}`;
      if (docs.codeLanguage) extraParts.push(`lang="${docs.codeLanguage}"`);
      if (docs.action) extraParts.push(`docs-action="${docs.action}"`);
    }
  }

  // 20. News, Editorial Media & Paywall Dismissal
  if (activeArchetypes.has('news_editorial')) {
    const news = extractNewsEditorialContext(el);
    if (news) {
      if (news.headline) group = formatArticleDescriptor(news);
      if (news.isPaywallDismiss) extraParts.push(`paywall="dismiss"`);
      if (news.action) extraParts.push(`news-action="${news.action}"`);
    }
  }

  return {
    label,
    group,
    extraMeta: extraParts.length > 0 ? extraParts.join(' ') : undefined,
  };
}
