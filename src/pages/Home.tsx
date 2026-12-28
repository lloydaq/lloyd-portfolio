import { useEffect } from 'react';
import { Below } from '../components/Below';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { keepPlaceOnTurn } from '../components/place';
import { Chronology } from './home/Chronology';
import { Contact, Crack } from './home/Contact';
import { Cover } from './home/Cover';
import { Evidence } from './home/Evidence';
import { Materials } from './home/Materials';
import { Practice } from './home/Practice';
import { Works } from './home/Works';

/** One scene after another, each in its own file, with its own stylesheet in src/styles/scenes. */
export function Home() {
  useEffect(keepPlaceOnTurn, []);
  return (
    <>
      <Header base="" />
      <main id="main">
        <Cover />
        <Below>
          <Works />
          <Evidence />
          <Practice />
          <Chronology />
          <Materials />
          <Crack />
          <Contact />
        </Below>
      </main>
      <Below>
        <Footer slab />
      </Below>
    </>
  );
}
