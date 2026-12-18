import { ClientStatus, ClientType } from '@pulse/models';
import { BadgeTone } from '@pulse/web/ui';

export const STATUS_LABELS: Record<ClientStatus, string> = {
  lead: 'Лид',
  active: 'Активный',
  inactive: 'Неактивный',
};

export const STATUS_TONES: Record<ClientStatus, BadgeTone> = {
  lead: 'warning',
  active: 'success',
  inactive: 'muted',
};

export const TYPE_LABELS: Record<ClientType, string> = {
  company: 'Компания',
  individual: 'Физлицо',
};

export const MANAGERS = ['Aliya K.', 'Bolat S.', 'Zhanna M.', 'Nurlan T.'];
