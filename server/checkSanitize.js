const { sanitizeRequest } = require('./middleware/sanitize');

const req = {
    body: JSON.parse(
        '{"email":{"$gt":""},"a.b":1,"name":"Amine","__proto__":{"admin":true}}'
    ),
};

sanitizeRequest(req, {}, () => {
    console.log(req.body, req.body.admin);
});