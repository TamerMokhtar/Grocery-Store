import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { setSearch } from '../../features/filters/filtersSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { Icon } from '../ui/Icon';

export function SearchBox() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const search = useAppSelector((s) => s.filters.search);

  const [text, setText] = useState(search);
  const debounced = useDebounce(text, 250);

  // Keep the box in sync when the query is changed elsewhere (e.g. "Reset filters").
  useEffect(() => {
    setText(search);
  }, [search]);
  // Push the debounced text into Redux so product selectors only run once typing pauses.
  useEffect(() => {
    dispatch(setSearch(debounced));
  }, [debounced, dispatch]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(setSearch(text));
    navigate('/shop');
  };

  return (
    <form className="search-box" role="search" onSubmit={submit}>
      <Icon name="search" size={18} />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search fruits, dairy, bread…"
        aria-label="Search products"
      />
    </form>
  );
}
