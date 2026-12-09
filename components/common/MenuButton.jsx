import Link from 'next/link';

import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';

import { ChevronRight } from 'lucide-react';

export const MenuButton = ({ active = false, disabled = false, item, href, onClick }) => {
  const { icon: Icon, label, subtitle } = item;

  return (
    <Tooltip title={`${label}: ${subtitle}`} placement="right">
      <span>
        <ButtonBase
          disableRipple
          component={disabled ? 'button' : Link}
          {...(disabled ? { type: 'button' } : { href })}
          aria-label={label}
          aria-current={active ? 'page' : undefined}
          disabled={disabled}
          onClick={disabled ? undefined : onClick}
          className={`nav-button${active ? ' active' : ''}`}
        >
          <span className="nav-icon-wrap">
            <Icon size={18} aria-hidden="true" />
          </span>

          <span className="nav-copy">
            <strong>{label}</strong>
          </span>

          <ChevronRight size={14} className="nav-chevron" aria-hidden="true" />
        </ButtonBase>
      </span>
    </Tooltip>
  );
};
