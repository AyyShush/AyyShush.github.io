import { AppLink } from '../../components/AppLink';
import { contactChannels, profile } from '../../content';

// The original contact list, approved by Aayush for publication. Frostymart is his own handle;
// friends are always shown offline so the list never implies anyone's real presence.
const ONLINE = ['Frostymart'];
const OFFLINE = ['LousyCake', 'thestuntmaster', 'ExpertOfTheGame', 'Yentley', 'NickPJ', 'Markuss'];

/**
 * "Contact Me!": the original MSN-style window. The conversation shows the approved contact
 * routes from the build configuration. The compose form stays inactive until a message route is
 * approved, so nothing typed here is ever sent anywhere.
 */
export function Messenger() {
  return (
    <div className="messenger">
      <div className="top-toolbar menu-strip" aria-hidden="true">
        <span>Messenger</span>
        <span>File</span>
        <span>View</span>
        <span>Actions</span>
        <span>Tools</span>
        <span>Help</span>
      </div>
      <div className="messenger-layout">
        <div className="contact-sidebar">
          <div className="contact-top">
            <button type="button" disabled>
              <span aria-hidden="true">＋</span>
              <br /> Add
            </button>
            <button type="button" disabled>
              <span aria-hidden="true">✉</span>
              <br />
              Send
            </button>
            <button type="button" disabled>
              <span aria-hidden="true">✎</span>
              <br />
              Status
            </button>
          </div>
          <div className="contact-list">
            <h4>Contacts Currently Online</h4>
            <ul>
              {ONLINE.map((c) => (
                <li key={c}>
                  <span className="presence online" />
                  <span className="visually-hidden">(online)</span>
                  {c}
                </li>
              ))}
            </ul>
            <h4>Contacts Not Online</h4>
            <ul>
              {OFFLINE.map((c) => (
                <li key={c}>
                  <span className="presence" />
                  <span className="visually-hidden">(offline)</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="messenger-container">
          <div className="messenger-toolbar">
            <button type="button" disabled>
              <span aria-hidden="true">☎</span>
              <br />
              Talk
            </button>
            <button type="button" disabled>
              <span aria-hidden="true">☷</span>
              <br /> Invite
            </button>
            <button type="button" disabled>
              <span aria-hidden="true">⊘</span>
              <br />
              Block
            </button>
          </div>
          <div className="message-header">
            To: <span>{profile.name}</span>
          </div>
          <div className="message-display" aria-live="off">
            <div className="chat-message">
              ~~Frostymart#~~ says: <br />
              I'm using my laptop now <br />
              nostalgia OS works really well!
            </div>
            <div className="chat-message">
              ~~Frostymart#~~ says: <br />
              brb gotta go grocery shopping with mum
            </div>
            <div className="chat-message self">
              ~~{profile.name}~~ says: <br />
              {profile.availability}
              <br />
              {contactChannels.length ? (
                <>
                  Reach me via{' '}
                  {contactChannels.map((c, i) => (
                    <span key={c.href}>
                      {i > 0 && ', '}
                      <a href={c.href} target="_blank" rel="noopener noreferrer">
                        {c.label}
                      </a>
                    </span>
                  ))}
                  .
                </>
              ) : (
                <>
                  Contact details are not available yet. In the meantime, see my{' '}
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>{' '}
                  or <AppLink href="/contact/">how I work</AppLink>.
                </>
              )}
            </div>
          </div>
          <form
            className="form-area"
            onSubmit={(e) => e.preventDefault()}
            aria-describedby="msn-off"
          >
            <label htmlFor="msn-message">Your message:</label>
            <textarea id="msn-message" placeholder="Type your message here..." disabled />
            <label htmlFor="msn-from">From:</label>
            <input id="msn-from" type="email" placeholder="Enter your email" disabled />
            <button type="submit" disabled>
              Send
            </button>
            <p id="msn-off" className="msn-offline">
              Messaging is offline: this form is not connected to anything yet.
            </p>
          </form>
          <div className="message-footer">Last message received on 04/01/2004 at 13:43</div>
        </div>
      </div>
    </div>
  );
}
