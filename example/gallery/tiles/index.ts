import { button, commandPalette, dialog, dropdownMenu, iconButton, switchTile, toolbarButton } from './actions'
import { aiMark, icon, motion } from './basics'
import { barList, chartFrame, charts, columnChart, comboChart, donutChart, lineChart, progressRing, sparkline } from './charts'
import { chatMessage, chatReply, chatSystemLine, chatTimeline, composer } from './chat'
import { avatar, callPanelHeader, descriptionList, highlight, inlineAction, kbd, mediaButton, mediaViewer, presence, separatorDot, statCard, tag, timeline } from './display'
import { alert, emptyState, progress, skeleton } from './feedback'
import { drawer, growMenu, popover, toast, tooltip, touchSheet } from './floats'
import { cascader, checkbox, choiceChip, combobox, field, fixedTextField, radio, searchField, segmented, select, slider, textField, timeField } from './inputs'
import { disclosure, divider, dock, formGroup, formPane, paneHeader, recordDisclosure, scrollArea } from './layout'
import { filter, list, sidebar, sidebarStatusEntry, swipeRow, touchNavigation } from './lists'
import { badge, card, table, tabs } from './records'
import type { TileScene } from './scene'

/** 组件页 key 对应的画面，目录里每一格都有 */
export const TILES: Record<string, TileScene> = {
  icon, 'ai-mark': aiMark, motion,
  button, 'icon-button': iconButton, 'toolbar-button': toolbarButton, 'command-palette': commandPalette,
  checkbox, 'choice-chip': choiceChip, select, 'text-field': textField, 'fixed-text-field': fixedTextField, 'search-field': searchField, field, segmented, combobox, cascader, radio, switch: switchTile, slider, 'time-field': timeField,
  'call-panel-header': callPanelHeader, 'inline-action': inlineAction, 'media-button': mediaButton, 'media-viewer': mediaViewer, tag, badge, presence, avatar, 'stat-card': statCard, 'description-list': descriptionList, timeline, highlight, kbd, 'separator-dot': separatorDot,
  charts, 'column-chart': columnChart, 'line-chart': lineChart, 'combo-chart': comboChart, 'donut-chart': donutChart, 'bar-list': barList, sparkline, 'progress-ring': progressRing, 'chart-frame': chartFrame,
  card, 'form-group': formGroup, 'form-pane': formPane, divider, dock, 'scroll-area': scrollArea, disclosure, 'record-disclosure': recordDisclosure, 'pane-header': paneHeader,
  list, filter, table, 'touch-swipe-row': swipeRow,
  sidebar, 'sidebar-status-entry': sidebarStatusEntry, tabs, 'touch-navigation': touchNavigation,
  'dropdown-menu': dropdownMenu, 'grow-menu': growMenu, popover, dialog, drawer, 'touch-sheet': touchSheet,
  toast, alert, tooltip, skeleton, progress, 'empty-state': emptyState,
  'chat-message': chatMessage, 'chat-reply': chatReply, 'chat-timeline': chatTimeline, 'chat-system-line': chatSystemLine, composer,
}
