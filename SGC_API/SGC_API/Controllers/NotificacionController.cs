using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class NotificacionController : ApiController
    {
        // GET api/notificacion
        public List<Notificacion> Get()
        {
            return NotificacionData.Listar();
        }

        // GET api/notificacion/5
        public List<Notificacion> Get(int id)
        {
            return NotificacionData.Obtener(id);
        }

        // POST api/notificacion
        public bool Post([FromBody] Notificacion oNotif)
        {
            return NotificacionData.registrarNotificacion(oNotif);
        }

        // PUT api/notificacion
        public bool Put([FromBody] Notificacion oNotif)
        {
            return NotificacionData.actualizarNotificacion(oNotif);
        }

        // DELETE api/notificacion/5
        public bool Delete(int id)
        {
            return NotificacionData.eliminarNotificacion(id);
        }
    }
}
