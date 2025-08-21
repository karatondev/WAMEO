const queueMessageFormat = (sender, to, type, body) => {
  let formattedRecipient = to.replace(/\D/g, '');
  if (formattedRecipient.startsWith('0')) {
    formattedRecipient = '62' + formattedRecipient.substr(1);
  }

  let msg = {};
  if (type == "text") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        text: {
          body: body.text
        }
      })
    };
  }

  else if (type == "image") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        image: {
          url: body.image,
          caption: body.caption
        }
      })
    };
  }

  else if (type == "document") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        document: {
          url: body.document,
          caption: body.caption
        }
      })
    };
  }

  else if (type == "location") {
    msg = {
      body: JSON.stringify({
        sessionId: sender,
        to: formattedRecipient,
        type: type,
        location: {
          latitude: body.longitude,
          longitude: body.latitude,
          description: body.caption
        }
      })
    };
  }

  return msg;
}

module.exports = queueMessageFormat;
