import { useLanguage } from "../context/LanguageContext";

const Privacy = () => {
  const { t } = useLanguage();

  return (
    <section className="contact">
      <div className="container">
        <div className="contact-inner">
          <h1>{t("privacy.heading")}</h1>
          <p>{t("privacy.intro")}</p>
          <h2>{t("privacy.collectHeading")}</h2>
          <p>{t("privacy.collectBody")}</p>
          <h2>{t("privacy.useHeading")}</h2>
          <p>{t("privacy.useBody")}</p>
          <h2>{t("privacy.processorsHeading")}</h2>
          <p>{t("privacy.processorsBody")}</p>
          <h2>{t("privacy.careHeading")}</h2>
          <p>{t("privacy.careBody")}</p>
          <h2>{t("privacy.contactHeading")}</h2>
          <p>
            {t("privacy.contactBody")}{" "}
            <a href="mailto:info@alexcuriel.com">info@alexcuriel.com</a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Privacy;
