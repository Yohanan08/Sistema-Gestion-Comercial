using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Respaldo
    {
        public int id_respaldo { get; set; }
        public DateTime fecha { get; set; }
        public string tipo { get; set; }
        public string estado { get; set; }
        public string ruta_archivo { get; set; }
    }
}