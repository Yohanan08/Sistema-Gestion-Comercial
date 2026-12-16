using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Log_AuditoriaController : ApiController
    {
        // GET api/log_auditoria
        public List<Log_Auditoria> Get()
        {
            return Log_AuditoriaData.Listar();
        }

        // GET api/log_auditoria/5
        public List<Log_Auditoria> Get(int id)
        {
            return Log_AuditoriaData.Obtener(id);
        }

        // POST api/log_auditoria
        public bool Post([FromBody] Log_Auditoria oLog)
        {
            return Log_AuditoriaData.registrarLogAuditoria(oLog);
        }

        // PUT api/log_auditoria
        public bool Put([FromBody] Log_Auditoria oLog)
        {
            return Log_AuditoriaData.actualizarLogAuditoria(oLog);
        }

        // DELETE api/log_auditoria/5
        public bool Delete(int id)
        {
            return Log_AuditoriaData.eliminarLogAuditoria(id);
        }
    }
}
