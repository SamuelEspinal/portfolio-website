import React, { useRef, useState } from "react";
import emailjs from "emailjs-com";
import "../styles/ContactMe.css";

const ContactMe = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
      });
    
    const [error, setError] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const sendingRef = useRef(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
        setIsSubmitted(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (sendingRef.current) return;
        sendingRef.current = true;
        setIsSending(true);
        setIsSubmitted(false);
        setError(null);

        try {
            await emailjs.send(
                "service_1d78upm",
                "template_kemxo6e",
                { ...formData },
                "JQoDAd0ItsO1Q1KHn"
            );
            setFormData({ name: "", email: "", message: "" });
            setIsSubmitted(true);
        } catch {
            setError("Failed to send your message. Please try again later.");
        } finally {
            sendingRef.current = false;
            setIsSending(false);
        }
    };
    return (
    <div className="contact-page">
        <div className="contact-container">
            <h1>Contact Me</h1>
            <form onSubmit={handleSubmit} className="contact-form" aria-busy={isSending}>
                <p role="status" className="success-message">{isSubmitted ? "Your message has been sent. Thank you for reaching out!" : ""}</p>{error && <p role="alert" className="error-message">{error}</p>}

                <div className="form-group">
                    <label htmlFor="name">Your Name</label>
                    <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange} disabled={isSending}
                    required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">Your Email</label>
                    <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange} disabled={isSending}
                    required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="message">Your Message</label>
                    <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange} disabled={isSending}
                    rows="5"
                    required
                    ></textarea>
                </div>
                <button type="submit" className="submit-button" disabled={isSending}>
                    {isSending ? "Sending…" : "Send"}
                </button>
            </form>
        </div>
    </div>
    );
};
    
    export default ContactMe;
