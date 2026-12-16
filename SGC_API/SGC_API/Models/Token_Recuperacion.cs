using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Token_Recuperacion
    {
        public int id_token { get; set; }
        public int id_usuario { get; set; }
        public string token { get; set; }
        public DateTime fecha_expiracion { get; set; }
        public bool usado { get; set; }
        public DateTime fecha_creacion { get; set; }
    }
}