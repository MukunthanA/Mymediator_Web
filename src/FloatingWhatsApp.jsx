import React from 'react'
import { FloatingWhatsApp } from '@digicroz/react-floating-whatsapp'

function WhatsAppWidget() {

    return (
        <>
            <FloatingWhatsApp
                phoneNumber='+917502065825'
                accountName='My Mediator'
                avatar='https://www.mymediator.in/assets/logo-DJ9jpmE8.png'
                statusMessage='Typically replies within 5 mins'
                chatMessage='Hello! 👋 How can we help you today?'
                darkMode={false}
                allowClickAway={true}
                buttonStyle={{ backgroundColor: '#25D366' }}
                chatboxStyle={{ borderRadius: '20px' }}
                allowEsc={true}
                notification={true}
                notificationSound={true}
            />
        </>
    )
}

export default WhatsAppWidget