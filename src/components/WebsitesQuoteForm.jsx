import { useId, useState } from "react";

const initialFields = {
  name: "",
  businessName: "",
  email: "",
  phone: "",
  message: "",
  need: "New site",
  lang: "en",
};

const LANG_EMAIL = {
  en: "English",
  es: "Spanish",
  pt: "Portuguese",
  multi: "More than one",
  both: "More than one",
};

const WebsitesQuoteForm = ({ copy }) => {
  const [fields, setFields] = useState(initialFields);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState({});
  const formErrorId = useId();

  const updateField = (key) => (event) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next = {};
    if (!fields.name.trim()) next.name = copy.nameError;
    if (!fields.businessName.trim()) next.businessName = copy.businessError;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) next.email = copy.emailError;
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("idle");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    const phone = fields.phone.trim();
    const extras = [
      `Need: ${fields.need}`,
      `Language: ${LANG_EMAIL[fields.lang] ?? fields.lang}`,
    ];
    if (phone) extras.unshift(`Phone: ${phone}`);

    const note = fields.message.trim();
    const message = note ? `${extras.join("\n")}\n\n${note}` : extras.join("\n");

    const data = {
      name: fields.name.trim(),
      email: fields.email.trim(),
      inquiryType: "project",
      inquiryTypeLabel: "Website quote",
      businessName: fields.businessName.trim(),
      projectType: "new-website",
      projectTypeLabel: fields.need,
      message,
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        let messageText = copy.sendError;
        try {
          const body = await response.json();
          if (body.error) messageText = body.error;
        } catch {
          // Non-JSON error body.
        }
        throw new Error(messageText);
      }

      setStatus("success");
      setFields(initialFields);
      setErrors({});
    } catch (error) {
      setErrorMessage(error.message || copy.sendError);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="ws-done show" role="status">
        <div>
          <div className="ws-ck" aria-hidden="true">
            ✓
          </div>
          <h3>{copy.doneTitle}</h3>
          <p>{copy.doneBody}</p>
        </div>
      </div>
    );
  }

  const described = (key, id) => (errors[key] ? `${id} ${formErrorId}` : undefined);

  return (
    <form className="ws-form reveal" onSubmit={handleSubmit} noValidate>
      <div className="ws-frow">
        <div className="ws-field">
          <label htmlFor="quote-name">
            {copy.name} <span className="req" aria-hidden="true">*</span>
            <span className="sr-only"> {copy.required}</span>
          </label>
          <input
            required
            type="text"
            id="quote-name"
            name="name"
            autoComplete="name"
            value={fields.name}
            onChange={updateField("name")}
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={described("name", "quote-name-error")}
            placeholder="Jordan Lee"
          />
        </div>
        <div className="ws-field">
          <label htmlFor="quote-business">
            {copy.business} <span className="req" aria-hidden="true">*</span>
            <span className="sr-only"> {copy.required}</span>
          </label>
          <input
            required
            type="text"
            id="quote-business"
            name="businessName"
            autoComplete="organization"
            value={fields.businessName}
            onChange={updateField("businessName")}
            aria-invalid={errors.businessName ? "true" : undefined}
            aria-describedby={described("businessName", "quote-business-error")}
            placeholder="Harbor Street Café"
          />
        </div>
      </div>

      <div className="ws-frow">
        <div className="ws-field">
          <label htmlFor="quote-email">
            {copy.email} <span className="req" aria-hidden="true">*</span>
            <span className="sr-only"> {copy.required}</span>
          </label>
          <input
            required
            type="email"
            id="quote-email"
            name="email"
            autoComplete="email"
            inputMode="email"
            value={fields.email}
            onChange={updateField("email")}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={described("email", "quote-email-error")}
            placeholder="you@yourbusiness.com"
          />
        </div>
        <div className="ws-field">
          <label htmlFor="quote-phone">
            {copy.phone} <span className="ws-optional">{copy.optional}</span>
          </label>
          <input
            type="tel"
            id="quote-phone"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            value={fields.phone}
            onChange={updateField("phone")}
            placeholder="(619) 555-0148"
          />
        </div>
      </div>

      <fieldset className="ws-chips-group">
        <legend>{copy.needLegend}</legend>
        <div className="ws-chips">
          {copy.needs.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="need"
                value={value}
                checked={fields.need === value}
                onChange={updateField("need")}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="ws-chips-group">
        <legend>{copy.langLegend}</legend>
        <div className="ws-chips">
          {copy.langs.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="lang"
                value={value}
                checked={fields.lang === value}
                onChange={updateField("lang")}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="ws-field">
        <label htmlFor="quote-message">{copy.goal}</label>
        <textarea
          id="quote-message"
          name="message"
          rows={4}
          value={fields.message}
          onChange={updateField("message")}
          placeholder={copy.goalPlaceholder}
        />
      </div>

      <div id={formErrorId} aria-live="polite">
        {errors.name ? <p id="quote-name-error" className="form-error">{errors.name}</p> : null}
        {errors.businessName ? <p id="quote-business-error" className="form-error">{errors.businessName}</p> : null}
        {errors.email ? <p id="quote-email-error" className="form-error">{errors.email}</p> : null}
        {status === "error" ? <p className="form-error">{errorMessage}</p> : null}
      </div>

      <p>
        <a href="/privacy">{copy.privacyLink}</a>
      </p>
      <button className="ws-btn" type="submit" disabled={status === "submitting"}>
        <span>{status === "submitting" ? copy.sending : copy.submit}</span>
        <span className="ws-arr" aria-hidden="true">
          →
        </span>
      </button>
    </form>
  );
};

export default WebsitesQuoteForm;
