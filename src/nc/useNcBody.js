import { useEffect } from 'react';

/* Switches on the NoCap VC page theme (see nc.css) only while a page that uses it is mounted. */
export default function useNcBody(extra) {
  useEffect(function () {
    var b = document.body, h = document.documentElement;
    b.classList.add('nc-on'); h.classList.add('nc-on');
    if (extra) b.classList.add(extra);
    return function () {
      b.classList.remove('nc-on'); h.classList.remove('nc-on');
      if (extra) b.classList.remove(extra);
    };
  }, [extra]);
}
