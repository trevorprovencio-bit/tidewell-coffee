import './not-found.css';
import { meta, url } from '@/lib/site';
import Birds from '@/components/Birds';

export const metadata = meta({
  title: "Page not found | Tidewell Coffee Co.",
  description: "This page is not here, but the coffee is.",
  noindex: true,
});

export default function NotFound() {
  return (
    <>
      <main id="main">
        <section className="lost grain">
        <Birds color="#B4BAC0" contained />
          <div className="wrap">
            <div>
              <h1>Wiped out. This page is not here.</h1>
              <p>The link may be old or the address mistyped. The coffee is still where you left it.</p>
              <div className="acts">
                <a className="btn" href={url('/')}>Back to the homepage<i className="ph ph-arrow-right"></i></a>
                <a className="btn ghost" href={url('/#shop')}>Shop the beans</a>
              </div>
            </div>
            <span className="art surfer" aria-hidden="true"></span>
          </div>
        </section>
      </main>
    </>
  );
}
