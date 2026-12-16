using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Notificacion
    {
        public int id_notificacion { get; set; }
        public int? id_cliente { get; set; }
        public int? id_usuario { get; set; }
        public string tipo { get; set; }
        public string mensaje { get; set; }
        public DateTime fecha { get; set; }
        public bool enviado { get; set; }
    }
}