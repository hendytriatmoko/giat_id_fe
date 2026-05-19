import { UniFiClient } from '@panoptic-it-solutions/unifi-api-client'
import axios from 'axios'
import https from 'https'
import dotenv from 'dotenv'

dotenv.config()

const unifiUrl = process.env.UNIFI_URL
const unifiUsername = process.env.UNIFI_USERNAME
const unifiPassword = process.env.UNIFI_PASSWORD
const unifiSite = process.env.UNIFI_SITE

export default async function (req, res, next) {
  if (req.url === '/devices') {
    try {
      const client = new UniFiClient(unifiUrl, {
        username: unifiUsername,
        password: unifiPassword,
        site: unifiSite,
        strictSSL: false, // allow self-signed SSL
        timeout: 10000,
      })

      await client.login()
      const devices = await client.devices.listDevices()
      await client.logout()

      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(devices))
    } catch (err) {
      res.statusCode = 500
      res.end(JSON.stringify({ error: err.message }))
    }
  }

  else if (req.url === '/clients') {
    try {
      // login manual pakai axios
      const loginResp = await axios.post(
        `${unifiUrl}/api/login`,
        {
          username: unifiUsername,
          password: unifiPassword
        },
        {
          httpsAgent: new https.Agent({ rejectUnauthorized: false })
        }
      )

      const cookies = loginResp.headers['set-cookie']

      // ambil client list (stat/sta)
      const clientsResp = await axios.get(
        `${unifiUrl}/api/s/${unifiSite}/stat/sta`,
        {
          headers: { Cookie: cookies.join(';') },
          httpsAgent: new https.Agent({ rejectUnauthorized: false })
        }
      )

      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(clientsResp.data))
    } catch (err) {
      res.statusCode = 500
      res.end(JSON.stringify({ error: err.message }))
    }
  }

  else {
    next()
  }
}
