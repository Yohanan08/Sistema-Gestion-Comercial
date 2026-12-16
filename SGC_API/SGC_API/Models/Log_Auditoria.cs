using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Log_Auditoria
    {
        public int id_log { get; set; }
        public int? id_usuario { get; set; }
        public string accion { get; set; }
        public string tabla_afectada { get; set; }
        public int? id_registro_afectado { get; set; }
        public string detalle { get; set; }
        public string ip_origen { get; set; }
        public DateTime fecha { get; set; }
    }
}