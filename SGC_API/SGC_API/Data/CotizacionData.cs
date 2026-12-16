using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class CotizacionData
    {
        // 1. REGISTRAR COTIZACIÓN
        public static bool registrarCotizacion(Cotizacion oCotizacion)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizaciones_registrar {oCotizacion.id_cliente}, {oCotizacion.id_usuario}, NULL, '{oCotizacion.estado}', {oCotizacion.subtotal}, {oCotizacion.iva}, {oCotizacion.total}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR COTIZACIÓN
        public static bool actualizarCotizacion(Cotizacion oCotizacion)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizaciones_actualizar {oCotizacion.id_cotizacion}, {oCotizacion.id_cliente}, {oCotizacion.id_usuario}, NULL, '{oCotizacion.estado}', {oCotizacion.subtotal}, {oCotizacion.iva}, {oCotizacion.total}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR COTIZACIÓN
        public static bool eliminarCotizacion(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizaciones_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR COTIZACIONES
        public static List<Cotizacion> Listar()
        {
            List<Cotizacion> oLista = new List<Cotizacion>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_cotizaciones_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Cotizacion()
                    {
                        id_cotizacion = Convert.ToInt32(dr["id_cotizacion"]),
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        estado = dr["estado"].ToString(),
                        subtotal = Convert.ToDecimal(dr["subtotal"]),
                        iva = Convert.ToDecimal(dr["iva"]),
                        total = Convert.ToDecimal(dr["total"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER COTIZACIÓN POR ID
        public static List<Cotizacion> Obtener(int id)
        {
            List<Cotizacion> oLista = new List<Cotizacion>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizaciones_consultar @id_cotizacion = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Cotizacion()
                    {
                        id_cotizacion = Convert.ToInt32(dr["id_cotizacion"]),
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        estado = dr["estado"].ToString(),
                        subtotal = Convert.ToDecimal(dr["subtotal"]),
                        iva = Convert.ToDecimal(dr["iva"]),
                        total = Convert.ToDecimal(dr["total"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}