import { contact } from '../data/site';
import { Button } from './Button';
import { Icon } from './Icon';
import { Reveal } from './Motion';
import { VisitWord } from './HeadingSymbols';

export function LocateUs() {
  return (
    <section id="locate" className="locate" aria-labelledby="locate-title">
      <div className="wrap">
        <div className="section-index">
          <b>08</b>
          <i />
          <span>Locate us</span>
        </div>

        <div className="locate-grid">
          <div className="locate-info">
            <Reveal>
              <h2 id="locate-title">
                <VisitWord /> our
                <br />
                <em>centre.</em>
              </h2>
            </Reveal>

            <Reveal delay={100} className="locate-details">
              <div className="locate-meta">
                <div className="locate-row">
                  <Icon name="pin" size={18} />
                  <div>
                    <span>Address</span>
                    <p>{contact.address}</p>
                  </div>
                </div>
                <div className="locate-row">
                  <Icon name="clock" size={18} />
                  <div>
                    <span>Hours</span>
                    <p>{contact.hours}</p>
                  </div>
                </div>
                <div className="locate-row">
                  <Icon name="phone" size={18} />
                  <div>
                    <span>Phone</span>
                    <p>
                      <a href={contact.tel}>{contact.phone}</a>
                    </p>
                  </div>
                </div>
              </div>

              <div className="locate-actions">
                <Button href={contact.directions}>
                  Get directions <Icon name="arrowUpRight" size={18} />
                </Button>
                <a className="link-arrow" href={contact.mapShare} target="_blank" rel="noreferrer">
                  Open in Google Maps <Icon name="arrowUpRight" size={16} />
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={160} className="locate-map-card">
            <div className="locate-map-bar">
              <span>PULIAMPATTI · ERODE</span>
              <small>PIN 638459</small>
            </div>
            <iframe
              className="locate-iframe"
              title="CSC Computer Education Centre, Puliampatti on Google Maps"
              src={contact.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
