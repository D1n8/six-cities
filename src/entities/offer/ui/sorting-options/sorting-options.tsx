import { memo, useState } from 'react';
import classNames from 'classnames';
import { SORT_OPTIONS } from '../../consts/sorting';
import type { SortType } from '../../consts/sorting';

type SortingOptionsProps = {
  sortType: SortType;
  onSortChange: (sortType: SortType) => void;
};

function SortingOptions({ sortType, onSortChange }: SortingOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by </span>
      <button
        className="places__sorting-type button"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {sortType}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use href="#icon-arrow-select"></use>
        </svg>
      </button>
      <ul
        className={classNames('places__options', 'places__options--custom', {
          'places__options--opened': isOpen,
        })}
      >
        {SORT_OPTIONS.map((option) => (
          <li
            className={classNames('places__option', {
              'places__option--active': option === sortType,
            })}
            key={option}
          >
            <button
              className="button"
              type="button"
              onClick={() => {
                onSortChange(option);
                setIsOpen(false);
              }}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </form>
  );
}

const MemoizedSortingOptions = memo(SortingOptions);

export default MemoizedSortingOptions;
