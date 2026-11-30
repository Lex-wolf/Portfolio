const Testimonials = ({ items = [], heading, intro }) => {
  if (!items.length) return null;

  return (
    <section className="ws-s" aria-labelledby="owner-quotes-heading">
      <div className="container">
        <div className="ws-head reveal">
          <div>
            <h2 id="owner-quotes-heading" className="ws-disp">
              {heading}
            </h2>
          </div>
          {intro ? <p>{intro}</p> : null}
        </div>
        <ul className="ws-quotes">
          {items.map((item) => (
            <li key={`${item.name}-${item.business}`}>
              <figure className="ws-quote">
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption>
                  {item.name}, {item.business}, {item.city}
                  {item.result ? ` — ${item.result}` : ""}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Testimonials;
