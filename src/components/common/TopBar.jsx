import { IconMail, IconPhone } from '@tabler/icons-react'
import { contact } from '../../constants/contact'

const TopBar = () => {
  return (
    <div className="top-bar">
      <div className="header-inner top-bar-row">
        <div className="text-header-info">
          <a className="phone-head" href={contact.phoneHref}>
            <IconPhone size={16} stroke={1.8} />
            <span className="contact-label">{contact.phone}</span>
          </a>
          <a className="email-head" href={contact.emailHref}>
            <IconMail size={16} stroke={1.8} />
            <span className="contact-label">{contact.email}</span>
          </a>
        </div>
        <div className="top-right-header" />
      </div>
    </div>
  )
}

export default TopBar
